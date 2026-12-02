import { Test, TestingModule } from '@nestjs/testing';
import { CardsService } from '../cards/cards.service';
import { QuestionnairesService } from '../questionnaires/questionnaires.service';
import { FormsController } from './forms.controller';
import { InvitesService } from '../invites/invites.service';

describe('FormsController', () => {
  let controller: FormsController;
  const invitesService = { findActiveByToken: jest.fn() };
  const questionnairesService = {
    findLatestVersion: jest.fn(),
    findLatestConsents: jest.fn(),
  };

  const QUESTIONNAIRE_ID = 2;
  const appointmentAt = new Date('2030-01-01T10:00:00Z');
  const sections = [
    {
      title: 'Stan zdrowia',
      questions: [{ id: 'allergies', type: 'yes_no', label: 'Alergie' }],
    },
  ];

  // Test Data Builder: an active invite of a new client; override what a test cares about.
  const makeInvite = (client: Record<string, unknown> = {}) => ({
    id: 1,
    tokenHash: 'secret-hash',
    appointmentAt,
    client: {
      firstName: 'Ewa',
      phone: '+48500100200',
      birthDate: null,
      ...client,
    },
    treatment: {
      slug: 'modelowanie-ust',
      name: 'Modelowanie ust',
      questionnaireId: QUESTIONNAIRE_ID,
    },
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FormsController],
      providers: [
        { provide: InvitesService, useValue: invitesService },
        { provide: QuestionnairesService, useValue: questionnairesService },
        { provide: CardsService, useValue: { submitForm: jest.fn() } },
      ],
    }).compile();

    jest.clearAllMocks();
    invitesService.findActiveByToken.mockResolvedValue(makeInvite());
    questionnairesService.findLatestVersion.mockResolvedValue({
      id: 5,
      questionnaireId: QUESTIONNAIRE_ID,
      version: 2,
      clientForm: { sections },
      procedureForm: {
        sections: [{ title: 'Preparat', questions: [] }],
      },
    });
    questionnairesService.findLatestConsents.mockResolvedValue([
      {
        id: 7,
        consentTypeId: 2,
        version: 1,
        content: 'Oświadczam, że…',
        consentType: {
          code: 'treatment-lip-modeling',
          name: 'Zgoda na zabieg',
          required: true,
          questionnaireId: QUESTIONNAIRE_ID,
          sortOrder: 1,
        },
      },
    ]);
    controller = module.get<FormsController>(FormsController);
  });

  it('returns only the data the form needs', async () => {
    await expect(controller.findOne('token')).resolves.toStrictEqual({
      clientFirstName: 'Ewa',
      treatment: { slug: 'modelowanie-ust', name: 'Modelowanie ust' },
      appointmentAt,
      requiresVerification: false,
      questionnaire: { id: 5, sections },
      consents: [
        {
          id: 7,
          code: 'treatment-lip-modeling',
          name: 'Zgoda na zabieg',
          content: 'Oświadczam, że…',
          required: true,
        },
      ],
    });
  });

  it('loads the questionnaire and consents of the treatment', async () => {
    await controller.findOne('token');

    expect(questionnairesService.findLatestVersion).toHaveBeenCalledWith(
      QUESTIONNAIRE_ID,
    );
    expect(questionnairesService.findLatestConsents).toHaveBeenCalledWith(
      QUESTIONNAIRE_ID,
    );
  });

  it("never exposes Wiktoria's part of the form", async () => {
    const response = await controller.findOne('token');

    expect(JSON.stringify(response)).not.toContain('Preparat');
  });

  it('requires verification when the client has a birth date on file', async () => {
    invitesService.findActiveByToken.mockResolvedValueOnce(
      makeInvite({ birthDate: '1990-05-17' }),
    );

    const response = await controller.findOne('token');

    expect(response.requiresVerification).toBe(true);
    expect(JSON.stringify(response)).not.toContain('1990-05-17');
  });
});
