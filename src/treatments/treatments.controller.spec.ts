import { Test, TestingModule } from '@nestjs/testing';
import { TreatmentsController } from './treatments.controller';
import { TreatmentsService } from './treatments.service';

describe('TreatmentsController', () => {
  let controller: TreatmentsController;
  const treatmentsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TreatmentsController],
      providers: [{ provide: TreatmentsService, useValue: treatmentsService }],
    }).compile();

    jest.clearAllMocks();
    controller = module.get<TreatmentsController>(TreatmentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('findOne passes the slug to the service and returns its result', async () => {
    const slug = 'modelowanie-ust';
    const treatment = { slug };
    treatmentsService.findOne.mockResolvedValue(treatment);
    await expect(controller.findOne(slug)).resolves.toBe(treatment);
    expect(treatmentsService.findOne).toHaveBeenCalledWith(slug);
  });
});
