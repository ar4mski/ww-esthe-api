import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { Client } from './client.entity';
import { ClientsService } from './clients.service';

describe('ClientsService', () => {
  let service: ClientsService;
  const clientsRepository = {
    findOneBy: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientsService,
        {
          provide: getRepositoryToken(Client),
          useValue: clientsRepository,
        },
      ],
    }).compile();
    jest.clearAllMocks();
    service = module.get<ClientsService>(ClientsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('saves the client with a normalized phone number', async () => {
      const dto = {
        firstName: 'Ala',
        lastName: 'Testowa',
        phone: '123452452',
      };

      await service.create(dto);

      expect(clientsRepository.save).toHaveBeenCalledWith({
        ...dto,
        phone: '+48123452452',
      });
    });

    it('saves the client with a normalized email', async () => {
      const dto = {
        firstName: 'Ala',
        lastName: 'Testowa',
        phone: '+48123452452',
        email: 'ALA.testowa@gmail.com  ',
      };

      await service.create(dto);

      expect(clientsRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'ala.testowa@gmail.com',
        }),
      );
    });

    it('throws ConflictException when the phone number already exists', async () => {
      const uniqueViolation = new QueryFailedError('INSERT ...', [], {
        code: '23505',
      } as never);
      clientsRepository.save.mockRejectedValueOnce(uniqueViolation);

      const dto = {
        firstName: 'Ala',
        lastName: 'Testowa',
        phone: '123452452',
      };
      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('rethrows other database errors', async () => {
      const unknownError = new Error('Unknown db error');
      clientsRepository.save.mockRejectedValueOnce(unknownError);

      const dto = {
        firstName: 'Ala',
        lastName: 'Testowa',
        phone: '123452452',
      };
      await expect(service.create(dto)).rejects.toBe(unknownError);
    });
  });
});
