import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvitesModule } from '../invites/invites.module';
import { QuestionnairesModule } from '../questionnaires/questionnaires.module';
import { CardsService } from './cards.service';
import { SignedConsent } from './signed-consent.entity';
import { TreatmentCard } from './treatment-card.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TreatmentCard, SignedConsent]),
    InvitesModule,
    QuestionnairesModule,
  ],
  providers: [CardsService],
  exports: [CardsService],
})
export class CardsModule {}
