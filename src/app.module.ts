import { Module } from '@nestjs/common';
import { TreatmentsModule } from './treatments/treatments.module';

@Module({
  imports: [TreatmentsModule],
})
export class AppModule {}
