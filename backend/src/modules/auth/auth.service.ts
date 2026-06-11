import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import * as speakeasy from 'speakeasy';
import { PrismaService } from '../../database/prisma.service';
import { TokenService, TokenPayload } from './token.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SetupMfaDto } from './dto/mfa.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly SALT_ROUNDS = 12;

  constructor(
    private prisma: PrismaService,
    private tokenService: TokenService,
    private configService: ConfigService,
  ) {}

  async login(dto: LoginDto, ipAddress?: string, _userAgent?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: {
        profile: true,
        userRoles: {
          where: dto.tenantId ? { tenant_id: dto.tenantId } : { is_primary: true },
          include: { role: true, tenant: true },
          take: 1,
        },
      },
    });

    if (!user || user.deleted_at) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check account lockout
    if (user.locked_until && user.locked_until > new Date()) {
      throw new UnauthorizedException(
        `Account locked until ${user.locked_until.toISOString()}`
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash || '');
    if (!isPasswordValid) {
      await this.handleFailedLogin(user.id);
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check MFA
    if (user.mfa_enabled) {
      if (!dto.mfaCode) {
        throw new UnauthorizedException('MFA code required');
      }

      const isMfaValid = speakeasy.totp.verify({
        secret: this.decrypt(user.mfa_secret || ''),
        encoding: 'base32',
        token: dto.mfaCode,
        window: 2,
      });

      if (!isMfaValid) {
        throw new UnauthorizedException('Invalid MFA code');
      }
    }

    const primaryRole = user.userRoles[0];

    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      tenantId: primaryRole?.tenant_id,
      roles: primaryRole?.role ? [primaryRole.role.name] : [],
      permissions: primaryRole?.role?.permissions as string[] || [],
      isSuperAdmin: primaryRole?.role?.system_key === 'super_admin',
    };

    const tokens = await this.tokenService.generateTokens(payload, dto.rememberMe);

    // Reset failed attempts and update last login in a single write
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: new Date(),
        last_login_ip: ipAddress || null,
      },
    });

    return {
      user: this.sanitizeUser(user),
      tokens,
      tenant: primaryRole?.tenant
        ? {
            id: primaryRole.tenant.id,
            slug: primaryRole.tenant.slug,
            name: primaryRole.tenant.name,
            settings: primaryRole.tenant.settings,
            branding: primaryRole.tenant.branding,
          }
        : null,
    };
  }

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        password_hash: passwordHash,
        status: 'active',
        email_verified: false,
        profile: {
          create: {
            first_name: dto.firstName,
            last_name: dto.lastName,
            phone: dto.phone,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // If invitation token provided, auto-assign role
    if (dto.invitationToken) {
      await this.acceptInvitation(user.id, dto.invitationToken);
    }

    return {
      user: this.sanitizeUser(user),
      message: 'Registration successful. Please verify your email.',
    };
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await this.tokenService.revokeRefreshToken(refreshToken);
    } else {
      await this.tokenService.revokeAllUserTokens(userId);
    }

    return { message: 'Logged out successfully' };
  }

  async refresh(refreshToken: string) {
    return this.tokenService.refreshAccessToken(refreshToken);
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || user.deleted_at) {
      // Don't reveal if email exists
      return { message: 'If an account exists, a reset link has been sent.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiresAt = new Date();
    resetTokenExpiresAt.setHours(resetTokenExpiresAt.getHours() + 1);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        reset_token: resetToken,
        reset_token_expires_at: resetTokenExpiresAt,
      },
    });

    // TODO: Send email with reset link
    this.logger.log(`Password reset token generated for ${email}`);

    return { message: 'If an account exists, a reset link has been sent.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        reset_token: dto.token,
        reset_token_expires_at: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, this.SALT_ROUNDS);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password_hash: passwordHash,
        reset_token: null,
        reset_token_expires_at: null,
        failed_login_attempts: 0,
        locked_until: null,
      },
    });

    // Revoke all refresh tokens
    await this.tokenService.revokeAllUserTokens(user.id);

    return { message: 'Password reset successfully. Please log in with your new password.' };
  }

  async setupMfa(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.mfa_enabled) {
      throw new BadRequestException('MFA already enabled or user not found');
    }

    const secret = speakeasy.generateSecret({
      name: `LMS (${user.email})`,
      length: 32,
    });

    // Store encrypted secret temporarily (until verified)
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        mfa_secret: this.encrypt(secret.base32),
      },
    });

    return {
      secret: secret.base32,
      qrCodeUrl: secret.otpauth_url,
    };
  }

  async verifyAndEnableMfa(userId: string, dto: SetupMfaDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.mfa_secret) {
      throw new BadRequestException('MFA setup not initiated');
    }

    const isValid = speakeasy.totp.verify({
      secret: this.decrypt(user.mfa_secret),
      encoding: 'base32',
      token: dto.code,
      window: 2,
    });

    if (!isValid) {
      throw new BadRequestException('Invalid MFA code');
    }

    // Generate backup codes
    const backupCodes = Array.from({ length: 8 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase());
    const hashedBackupCodes = backupCodes.map((code) =>
      crypto.createHash('sha256').update(code).digest('hex'));

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        mfa_enabled: true,
        mfa_backup_codes: JSON.stringify(hashedBackupCodes),
      },
    });

    return {
      message: 'MFA enabled successfully',
      backupCodes,
    };
  }

  async disableMfa(userId: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.mfa_enabled) {
      throw new BadRequestException('MFA is not enabled');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash || '');
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        mfa_enabled: false,
        mfa_secret: null,
        mfa_backup_codes: null,
      },
    });

    return { message: 'MFA disabled successfully' };
  }

  private async handleFailedLogin(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    const attempts = user.failed_login_attempts + 1;
    const maxAttempts = 5;
    let lockedUntil: Date | null = null;

    if (attempts >= maxAttempts) {
      lockedUntil = new Date();
      lockedUntil.setMinutes(lockedUntil.getMinutes() + 30);
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        failed_login_attempts: attempts,
        locked_until: lockedUntil,
      },
    });
  }

  private async acceptInvitation(userId: string, token: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token },
      include: { role: true },
    });

    if (!invitation || invitation.expires_at < new Date()) {
      return;
    }

    await this.prisma.$transaction([
      this.prisma.userRole.create({
        data: {
          user_id: userId,
          tenant_id: invitation.tenant_id,
          role_id: invitation.role_id,
          is_primary: true,
        },
      }),
      this.prisma.invitation.update({
        where: { id: invitation.id },
        data: {
          accepted_at: new Date(),
          accepted_by: userId,
        },
      }),
    ]);
  }

  private sanitizeUser(user: Record<string, unknown>) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password_hash: _pw, mfa_secret: _mfa, mfa_backup_codes: _codes, reset_token: _token, ...safe } = user;
    return safe;
  }

  private encrypt(text: string): string {
    const key = crypto.scryptSync(
      this.configService.get<string>('jwt.secret', 'default-key'),
      'salt',
      32,
    );
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  private decrypt(encryptedText: string): string {
    const [ivHex, authTagHex, encrypted] = encryptedText.split(':');
    const key = crypto.scryptSync(
      this.configService.get<string>('jwt.secret', 'default-key'),
      'salt',
      32,
    );
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}
