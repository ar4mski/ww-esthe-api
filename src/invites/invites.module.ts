import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule } from '../clients/clients.module';
import { QuestionnairesModule } from '../questionnaires/questionnaires.module';
import { TreatmentsModule } from '../treatments/treatments.module';
import { ClientInvitesController } from './client-invites.controller';
import { FormsController } from './forms.controller';
import { Invite } from './invite.entity';
import { InvitesService } from './invites.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Invite]),
    ClientsModule,
    TreatmentsModule,
    QuestionnairesModule,
  ],
  providers: [InvitesService],
  controllers: [ClientInvitesController, FormsController],
})
export class InvitesModule {}
