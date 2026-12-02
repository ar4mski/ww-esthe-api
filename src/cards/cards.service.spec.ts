import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { InvitesService } from '../invites/invites.service';
import { QuestionnairesService } from '../questionnaires/questionnaires.service';
import { CardsService } from './cards.service';

// TODO: tests for submitForm (birth date rules, outdated form, consent rules, 23505 → 410).
describe('CardsService', () => {
  let service: CardsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CardsService,
        { provide: DataSource, useValue: { transaction: jest.fn() } },
        { provide: InvitesService, useValue: { findActiveByToken: jest.fn() } },
        {
          provide: QuestionnairesService,
          useValue: {
            findLatestVersion: jest.fn(),
            findLatestConsents: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CardsService>(CardsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
