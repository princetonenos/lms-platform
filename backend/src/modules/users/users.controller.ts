import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, InviteUserDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('institution_admin', 'super_admin', 'teacher')
  @RequirePermissions('user:read:institution')
  @ApiOperation({ summary: 'List users in institution' })
  async findAll(
    @TenantId() tenantId: string,
    @Query('role') role?: string,
    @Query('search') search?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.usersService.findAll(tenantId, {
      role,
      search,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
  }

  @Get('teachers')
  @Roles('institution_admin', 'super_admin', 'teacher')
  @RequirePermissions('user:read:institution')
  @ApiOperation({ summary: 'List all teachers' })
  async getTeachers(@TenantId() tenantId: string) {
    return this.usersService.getTeachers(tenantId);
  }

  @Get('students')
  @Roles('institution_admin', 'super_admin', 'teacher')
  @RequirePermissions('user:read:institution')
  @ApiOperation({ summary: 'List all students' })
  async getStudents(@TenantId() tenantId: string) {
    return this.usersService.getStudents(tenantId);
  }

  @Get('parents')
  @Roles('institution_admin', 'super_admin', 'teacher')
  @RequirePermissions('user:read:institution')
  @ApiOperation({ summary: 'List all parents' })
  async getParents(@TenantId() tenantId: string) {
    return this.usersService.getParents(tenantId);
  }

  @Post('invite')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('user:create:institution')
  @ApiOperation({ summary: 'Invite a new user by email' })
  async inviteUser(
    @TenantId() tenantId: string,
    @Body() data: InviteUserDto,
    @CurrentUser('sub') invitedBy: string,
  ) {
    return this.usersService.inviteUser(tenantId, data, invitedBy);
  }

  @Get(':id')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'Get user by ID' })
  async findOne(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.usersService.findOne(id, tenantId);
  }

  @Post()
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('user:create:institution')
  @ApiOperation({ summary: 'Create user' })
  async create(@Body() data: CreateUserDto, @TenantId() tenantId: string) {
    return this.usersService.create(data, tenantId);
  }

  @Patch(':id')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('user:update:institution')
  @ApiOperation({ summary: 'Update user' })
  async update(@Param('id') id: string, @Body() data: UpdateUserDto, @TenantId() tenantId: string) {
    return this.usersService.update(id, data, tenantId);
  }

  @Delete(':id')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('user:delete:institution')
  @ApiOperation({ summary: 'Delete user (soft delete)' })
  async remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.usersService.remove(id, tenantId);
  }
}
