import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionnaireVersion } from './questionnaire-version.entity';

@Injectable()
export class QuestionnairesService {
  constructor(
    @InjectRepository(QuestionnaireVersion)
    private readonly questionnaireVersionsRepository: Repository<QuestionnaireVersion>,
  ) {}

  async findLatestVersion(
    questionnaireId: number,
  ): Promise<QuestionnaireVersion> {
    const latestVersion = await this.questionnaireVersionsRepository.findOne({
      where: { questionnaireId },
      order: { version: 'desc' },
    });

    if (!latestVersion) {
      throw new NotFoundException(
        `Questionnaire ${questionnaireId} has no versions`,
      );
    }

    return latestVersion;
  }
}
