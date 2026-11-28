import { Test, TestingModule } from '@nestjs/testing';
import { FormsController } from './forms.controller';
import { InvitesService } from './invites.service';

describe('FormsController', () => {
  let controller: FormsController;
  const invitesService = { findActiveByToken: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FormsController],
      providers: [{ provide: InvitesService, useValue: invitesService }],
    }).compile();

    jest.clearAllMocks();
    controller = module.get<FormsController>(FormsController);
  });

  it('returns only the data the form needs', async () => {
    const appointmentAt = new Date('2030-01-01T10:00:00Z');
    invitesService.findActiveByToken.mockResolvedValueOnce({
      id: 1,
      tokenHash: 'secret-hash',
      appointmentAt,
      client: {
        firstName: 'Ewa',
        phone: '+48500100200',
        birthDate: null,
      },
      treatment: { slug: 'modelowanie-ust', name: 'Modelowanie ust' },
    });

    await expect(controller.findOne('token')).resolves.toStrictEqual({
      clientFirstName: 'Ewa',
      treatment: { slug: 'modelowanie-ust', name: 'Modelowanie ust' },
      appointmentAt,
      requiresVerification: false,
    });
  });

  it('requires verification when the client has a birth date on file', async () => {
    invitesService.findActiveByToken.mockResolvedValueOnce({
      appointmentAt: new Date('2030-01-01T10:00:00Z'),
      client: { firstName: 'Ewa', birthDate: '1990-05-17' },
      treatment: { slug: 'modelowanie-ust', name: 'Modelowanie ust' },
    });

    const response = await controller.findOne('token');

    expect(response.requiresVerification).toBe(true);
    expect(JSON.stringify(response)).not.toContain('1990-05-17');
  });
});
