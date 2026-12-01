import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConsentType } from './consent-type.entity';
import { ConsentVersion } from './consent-version.entity';
import { QuestionnaireVersion } from './questionnaire-version.entity';
import { QuestionnairesService } from './questionnaires.service';

describe('QuestionnairesService', () => {
  let questionnairesService: QuestionnairesService;
  const queryBuilder = {
    innerJoinAndSelect: jest.fn().mockReturnThis(),
    distinctOn: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
  };
  const consentVersionsRepository = {
    createQueryBuilder: jest.fn(() => queryBuilder),
  };
  const makeConsent = (overrides: Partial<ConsentType> = {}) => ({
    id: 6,
    consentType: {
      id: 1,
      code: 'treatment-pmu',
      name: 'Zgoda na zabieg makijażu permanentnego',
      required: true,
      questionnaireId: 1,
      sortOrder: 1,
      ...overrides,
    },
  });

  const questionnaireVersionsRepository = { findOne: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionnairesService,
        {
          provide: getRepositoryToken(ConsentVersion),
          useValue: consentVersionsRepository,
        },
        {
          provide: getRepositoryToken(QuestionnaireVersion),
          useValue: questionnaireVersionsRepository,
        },
      ],
    }).compile();

    jest.clearAllMocks();
    queryBuilder.getMany.mockResolvedValue([makeConsent()]);
    questionnairesService = module.get<QuestionnairesService>(
      QuestionnairesService,
    );
  });

  describe('findLatestVersion', () => {
    it('asks for the highest version of the questionnaire', async () => {
      questionnaireVersionsRepository.findOne.mockResolvedValueOnce({
        id: 5,
        version: 2,
      });

      await questionnairesService.findLatestVersion(2);

      expect(questionnaireVersionsRepository.findOne).toHaveBeenCalledWith({
        where: { questionnaireId: 2 },
        order: { version: 'desc' },
      });
    });

    it('returns the latest version', async () => {
      const latestVersion = { id: 5, version: 2 };
      questionnaireVersionsRepository.findOne.mockResolvedValueOnce(
        latestVersion,
      );

      await expect(questionnairesService.findLatestVersion(2)).resolves.toBe(
        latestVersion,
      );
    });

    it('throws NotFoundException when the questionnaire has no versions', async () => {
      questionnaireVersionsRepository.findOne.mockResolvedValueOnce(null);

      await expect(questionnairesService.findLatestVersion(2)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findLatestConsents', () => {
    it('filters consents by the questionnaire', async () => {
      await questionnairesService.findLatestConsents(1);
      expect(queryBuilder.where).toHaveBeenCalledWith(expect.any(String), {
        questionnaireId: 1,
      });
    });

    it('throws InternalServerErrorException when the questionnaire has no required treatment consent', async () => {
      queryBuilder.getMany.mockResolvedValueOnce([
        makeConsent({ questionnaireId: null }),
      ]);

      await expect(questionnairesService.findLatestConsents(1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('throws when the questionnaire-specific consent is optional', async () => {
      queryBuilder.getMany.mockResolvedValueOnce([
        makeConsent({ required: false }),
      ]);

      await expect(questionnairesService.findLatestConsents(1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('returns consents sorted by sort order', async () => {
      queryBuilder.getMany.mockResolvedValueOnce([
        makeConsent({ questionnaireId: null, required: false, sortOrder: 3 }),
        makeConsent({ sortOrder: 1 }),
        makeConsent({ questionnaireId: null, sortOrder: 2 }),
      ]);

      const consents = await questionnairesService.findLatestConsents(1);

      expect(consents.map(({ consentType }) => consentType.sortOrder)).toEqual([
        1, 2, 3,
      ]);
    });

    it('accepts a required consent specific to the questionnaire', async () => {
      queryBuilder.getMany.mockResolvedValueOnce([
        makeConsent({ questionnaireId: null, sortOrder: 2 }),
        makeConsent(),
      ]);

      await expect(
        questionnairesService.findLatestConsents(1),
      ).resolves.toHaveLength(2);
    });
  });
});
