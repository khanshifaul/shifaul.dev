// src/admin/admin.controller.ts
import {
  Controller,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Impersonation')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@Roles('admin', 'crm_agent', 'developer') // Configurable via environment
@Controller('admin')
export class AdminController {

  
}
