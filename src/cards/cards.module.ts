import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignedConsent } from './signed-consent.entity';
import { TreatmentCard } from './treatment-card.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TreatmentCard, SignedConsent])],
})
export class CardsModule {}
