import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, IsNull } from 'typeorm';
import { ClientsService } from '../clients/clients.service';
import { TreatmentsService } from '../treatments/treatments.service';
import { Invite } from './invite.entity';
import { InvitesService } from './invites.service';
import { hashToken } from './token';

describe('InvitesService', () => {
  let invitesService: InvitesService;
  const invitesRepository = {};
  const clientsService = {
    findOne: jest.fn(),
  };
  const treatmentsService = {
    findOne: jest.fn(),
  };
  const txInvitesRepository = {
    update: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((invite) => Promise.resolve({ id: 1, ...invite })),
  };
  const manager = {
    getRepository: jest.fn(() => txInvitesRepository),
  };
  const dataSource = {
    transaction: jest.fn((cb) => cb(manager)),
  };
  const configService = {
    getOrThrow: jest.fn(() => 'http://localhost:3000/karta'),
  };
  const CLIENT_ID = 1;
  const TREATMENT_ID = 3;
  const DAY = 24 * 60 * 60 * 1000;

  const yesterday = () => new Date(Date.now() - DAY);
  const tomorrow = () => new Date(Date.now() + DAY);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvitesService,
        {
          provide: getRepositoryToken(Invite),
          useValue: invitesRepository,
        },
        { provide: ClientsService, useValue: clientsService },
        { provide: TreatmentsService, useValue: treatmentsService },
        { provide: DataSource, useValue: dataSource },
        {
          provide: ConfigService,
          useValue: configService,
        },
      ],
    }).compile();

    jest.clearAllMocks();
    clientsService.findOne.mockResolvedValue({ id: CLIENT_ID });
    treatmentsService.findOne.mockResolvedValue({ id: TREATMENT_ID });

    invitesService = module.get<InvitesService>(InvitesService);
  });

  it('throws BadRequestException when appointment date is in the past', async () => {
    await expect(
      invitesService.createForClient(CLIENT_ID, 'modelowanie-ust', yesterday()),
    ).rejects.toThrow(BadRequestException);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('propagates NotFoundException when client does not exist', async () => {
    clientsService.findOne.mockRejectedValueOnce(new NotFoundException());

    await expect(
      invitesService.createForClient(CLIENT_ID, 'modelowanie-ust', tomorrow()),
    ).rejects.toThrow(NotFoundException);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('propagates NotFoundException when treatment does not exist', async () => {
    treatmentsService.findOne.mockRejectedValueOnce(new NotFoundException());

    await expect(
      invitesService.createForClient(CLIENT_ID, 'modelowanie-ust', tomorrow()),
    ).rejects.toThrow(NotFoundException);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('revokes active invites for the same client and treatment', async () => {
    await invitesService.createForClient(
      CLIENT_ID,
      'modelowanie-ust',
      tomorrow(),
    );

    expect(txInvitesRepository.update).toHaveBeenCalledWith(
      {
        clientId: CLIENT_ID,
        treatmentId: TREATMENT_ID,
        usedAt: IsNull(),
        revokedAt: IsNull(),
      },
      { revokedAt: expect.any(Date) },
    );
  });

  it('stores only the token hash, never the raw token', async () => {
    const { url } = await invitesService.createForClient(
      CLIENT_ID,
      'modelowanie-ust',
      tomorrow(),
    );

    const token = url.split('/').pop();
    const saved = txInvitesRepository.save.mock.calls[0][0];

    if (!token) {
      throw new Error(`No token in url: ${url}`);
    }

    expect(saved.tokenHash).toBe(hashToken(token));
    expect(JSON.stringify(saved)).not.toContain(token);
  });

  it('sets expiry to 24 hours after the appointment', async () => {
    const appointmentAt = tomorrow();
    await invitesService.createForClient(
      CLIENT_ID,
      'modelowanie-ust',
      appointmentAt,
    );

    const saved = txInvitesRepository.save.mock.calls[0][0];

    expect(saved.expiresAt).toEqual(new Date(appointmentAt.getTime() + DAY));
  });
});
