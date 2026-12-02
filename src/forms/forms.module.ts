import { Module } from '@nestjs/common';
import { CardsModule } from '../cards/cards.module';
import { InvitesModule } from '../invites/invites.module';
import { QuestionnairesModule } from '../questionnaires/questionnaires.module';
import { FormsController } from './forms.controller';

// Public form for the client. A facade over invites, questionnaires and cards,
// so InvitesModule and CardsModule never need to import each other.
@Module({
  imports: [InvitesModule, QuestionnairesModule, CardsModule],
  controllers: [FormsController],
})
export class FormsModule {}
