import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConsentVersion } from './consent-version.entity';
import { QuestionnaireVersion } from './questionnaire-version.entity';

@Injectable()
export class QuestionnairesService {
  constructor(
    @InjectRepository(ConsentVersion)
    private readonly consentVersion: Repository<ConsentVersion>,
    @InjectRepository(QuestionnaireVersion)
    private readonly questionnaireVersions: Repository<QuestionnaireVersion>,
  ) {}

  async findLatestVersion(
    questionnaireId: number,
  ): Promise<QuestionnaireVersion> {
    const latestVersion = await this.questionnaireVersions.findOne({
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

  async findLatestConsents(questionnaireId: number): Promise<ConsentVersion[]> {
    const consents = await this.consentVersion
      .createQueryBuilder('cv')
      .innerJoinAndSelect('cv.consentType', 'ct')
      .distinctOn(['cv.consentTypeId'])
      .where(
        'ct.questionnaireId IS NULL OR ct.questionnaireId = :questionnaireId',
        { questionnaireId },
      )
      .orderBy('cv.consentTypeId')
      .addOrderBy('cv.version', 'DESC')
      .getMany();

    const hasTreatmentConsent = consents.some(
      ({ consentType }) =>
        consentType.required && consentType.questionnaireId !== null,
    );

    if (!hasTreatmentConsent) {
      throw new InternalServerErrorException(
        `Questionnaire ${questionnaireId} has no required treatment consent`,
      );
    }

    return consents.sort(
      (a, b) => a.consentType.sortOrder - b.consentType.sortOrder,
    );
  }
}
