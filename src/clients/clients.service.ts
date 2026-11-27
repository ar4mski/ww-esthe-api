import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Client } from './client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { normalizeEmail, normalizePhone } from './normalize';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientsRepository: Repository<Client>,
  ) {}

  findAll(): Promise<Client[]> {
    return this.clientsRepository.find({
      order: { lastName: 'ASC', firstName: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Client> {
    const client = await this.clientsRepository.findOneBy({ id });

    if (!client) {
      throw new NotFoundException(`Client ${id} not found`);
    }

    return client;
  }

  async create(dto: CreateClientDto): Promise<Client> {
    const client = this.clientsRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: normalizePhone(dto.phone),
      email: dto.email ? normalizeEmail(dto.email) : undefined,
      notes: dto.notes,
    });

    try {
      return await this.clientsRepository.save(client);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'A client with this phone number already exists',
        );
      }

      throw error;
    }
  }
}
