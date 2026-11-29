import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QuestionnaireVersion } from './questionnaire-version.entity';
import { QuestionnairesService } from './questionnaires.service';

describe('QuestionnairesService', () => {
  let questionnairesService: QuestionnairesService;
  const questionnaireVersionsRepository = { findOne: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionnairesService,
        {
          provide: getRepositoryToken(QuestionnaireVersion),
          useValue: questionnaireVersionsRepository,
        },
      ],
    }).compile();

    jest.clearAllMocks();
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
});
