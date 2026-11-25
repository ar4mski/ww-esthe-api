import { Controller, Get, Param } from '@nestjs/common';
import { type Treatment } from './treatments.data';
import { TreatmentsService } from './treatments.service';

@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly treatmentsService: TreatmentsService) {}

  @Get()
  findAll(): Treatment[] {
    return this.treatmentsService.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string): Treatment {
    return this.treatmentsService.findOne(slug);
  }
}
