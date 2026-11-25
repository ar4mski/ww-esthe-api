import { Injectable, NotFoundException } from '@nestjs/common';
import { Treatment, treatments } from './treatments.data';

@Injectable()
export class TreatmentsService {
  findAll(): Treatment[] {
    return treatments;
  }

  findOne(slug: string): Treatment {
    const treatment = treatments.find((treatment) => treatment.slug === slug);

    if (!treatment) {
      throw new NotFoundException(`Treatment "${slug}" not found`);
    }

    return treatment;
  }
}
