import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Treatment } from './treatments.entity';

@Injectable()
export class TreatmentsService {
  constructor(
    @InjectRepository(Treatment)
    private readonly treatmentsRepository: Repository<Treatment>,
  ) {}

  findAll(): Promise<Treatment[]> {
    return this.treatmentsRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(slug: string): Promise<Treatment> {
    const treatment = await this.treatmentsRepository.findOneBy({ slug });

    if (!treatment) {
      throw new NotFoundException(`Treatment "${slug}" not found`);
    }

    return treatment;
  }
}
