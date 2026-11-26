import { Controller, Get, Param } from '@nestjs/common';
import { Treatment } from './treatments.entity';
import { TreatmentsService } from './treatments.service';

@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly treatmentsService: TreatmentsService) {}

  @Get()
  findAll(): Promise<Treatment[]> {
    return this.treatmentsService.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string): Promise<Treatment> {
    return this.treatmentsService.findOne(slug);
  }
}
