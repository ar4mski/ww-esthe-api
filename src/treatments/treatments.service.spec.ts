import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Treatment } from './treatments.entity';
import { TreatmentsService } from './treatments.service';

describe('TreatmentsService', () => {
  let service: TreatmentsService;
  const treatmentsRepository = {
    findOneBy: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TreatmentsService,
        {
          provide: getRepositoryToken(Treatment),
          useValue: treatmentsRepository,
        },
      ],
    }).compile();

    jest.clearAllMocks();
    service = module.get<TreatmentsService>(TreatmentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('throws NotFoundException when the treatment does not exist', async () => {
    treatmentsRepository.findOneBy.mockResolvedValue(null);
    await expect(service.findOne('barber')).rejects.toThrow(NotFoundException);
  });

  it('returns the treatment when it exists', async () => {
    const treatment = { slug: 'modelowanie-ust', name: 'Modelowanie ust' };
    treatmentsRepository.findOneBy.mockResolvedValue(treatment);

    // expect(await service.findOne('modelowanie-ust')).toBe(treatment);
    await expect(service.findOne('modelowanie-ust')).resolves.toBe(treatment);
  });
});
