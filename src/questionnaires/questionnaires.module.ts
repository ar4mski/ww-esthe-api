import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentType } from './consent-type.entity';
import { ConsentVersion } from './consent-version.entity';
import { QuestionnaireVersion } from './questionnaire-version.entity';
import { Questionnaire } from './questionnaire.entity';
import { QuestionnairesService } from './questionnaires.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Questionnaire,
      QuestionnaireVersion,
      ConsentType,
      ConsentVersion,
    ]),
  ],
  providers: [QuestionnairesService],
  exports: [QuestionnairesService],
})
export class QuestionnairesModule {}
