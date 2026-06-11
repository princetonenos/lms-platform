import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { InstitutionsService } from './institutions.service';
import { CreateInstitutionDto, UpdateInstitutionDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Institutions')
@Controller('institutions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class InstitutionsController {
  constructor(private institutionsService: InstitutionsService) {}

  @Get()
  @Roles('super_admin')
  @ApiOperation({ summary: 'List all institutions (Super Admin only)' })
  async findAll(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.institutionsService.findAll({
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
  }

  @Get(':id')
  @Roles('super_admin', 'institution_admin')
  @ApiOperation({ summary: 'Get institution by ID' })
  async findOne(@Param('id') id: string) {
    return this.institutionsService.findOne(id);
  }

  @Post()
  @Roles('super_admin')
  @ApiOperation({ summary: 'Create new institution' })
  async create(@Body() data: CreateInstitutionDto) {
    return this.institutionsService.create(data);
  }

  @Patch(':id')
  @Roles('super_admin', 'institution_admin')
  @ApiOperation({ summary: 'Update institution' })
  async update(@Param('id') id: string, @Body() data: UpdateInstitutionDto) {
    return this.institutionsService.update(id, data);
  }

  @Get(':id/settings')
  @Roles('super_admin', 'institution_admin')
  @ApiOperation({ summary: 'Get institution settings' })
  async getSettings(@Param('id') id: string) {
    const institution = await this.institutionsService.findOne(id);
    return { settings: institution.settings || {} };
  }

  @Delete(':id')
  @Roles('super_admin')
  @ApiOperation({ summary: 'Delete institution' })
  async remove(@Param('id') id: string) {
    return this.institutionsService.remove(id);
  }
}
