import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import * as crypto from 'crypto';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenPayload {
  sub: string;
  email: string;
  tenantId?: string;
  roles?: string[];
  permissions?: string[];
  isSuperAdmin?: boolean;
}

@Injectable()
export class TokenService {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async generateTokens(payload: TokenPayload, rememberMe = false): Promise<TokenPair> {
    const accessExpiration = this.configService.get<string>('jwt.accessExpiration', '15m');
    const refreshExpiration = rememberMe
      ? `${this.configService.get<number>('jwt.refreshMaxAge', 30)}d`
      : this.configService.get<string>('jwt.refreshExpiration', '7d');

    const accessToken = await this.jwtService.signAsync(payload, {
      // ConfigService returns string, but JwtSignOptions expects jsonwebtoken's StringValue type
      expiresIn: accessExpiration as any,
    });

    const refreshToken = crypto.randomBytes(40).toString('hex');
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const expiresIn = this.parseExpirationToSeconds(accessExpiration);
    const refreshExpiresAt = new Date();
    refreshExpiresAt.setDate(refreshExpiresAt.getDate() + this.parseExpirationToDays(refreshExpiration));

    await this.prisma.refreshToken.create({
      data: {
        user_id: payload.sub,
        token_hash: refreshTokenHash,
        expires_at: refreshExpiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<TokenPair> {
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token_hash: refreshTokenHash },
      include: {
        user: {
          include: {
            profile: true,
            userRoles: {
              where: { is_primary: true },
              include: { role: true },
            },
          },
        },
      },
    });

    if (!storedToken || storedToken.revoked_at || storedToken.expires_at < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Revoke old token
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked_at: new Date() },
    });

    const primaryRole = storedToken.user.userRoles[0];

    const payload: TokenPayload = {
      sub: storedToken.user.id,
      email: storedToken.user.email,
      tenantId: primaryRole?.tenant_id,
      roles: primaryRole?.role ? [primaryRole.role.name] : [],
      permissions: primaryRole?.role?.permissions as string[] || [],
      isSuperAdmin: primaryRole?.role?.system_key === 'super_admin',
    };

    return this.generateTokens(payload);
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await this.prisma.refreshToken.updateMany({
      where: { token_hash: refreshTokenHash },
      data: { revoked_at: new Date() },
    });
  }

  async revokeAllUserTokens(userId: string, exceptToken?: string): Promise<void> {
    const exceptHash = exceptToken
      ? crypto.createHash('sha256').update(exceptToken).digest('hex')
      : '';

    await this.prisma.refreshToken.updateMany({
      where: {
        user_id: userId,
        revoked_at: null,
        token_hash: { not: exceptHash },
      },
      data: { revoked_at: new Date() },
    });
  }

  private parseExpirationToSeconds(expiration: string): number {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // Default 15 minutes

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers: Record<string, number> = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400,
    };

    return value * (multipliers[unit] || 60);
  }

  private parseExpirationToDays(expiration: string): number {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) return 7;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers: Record<string, number> = {
      s: 1 / 86400,
      m: 1 / 1440,
      h: 1 / 24,
      d: 1,
    };

    return Math.ceil(value * (multipliers[unit] || 1));
  }
}
