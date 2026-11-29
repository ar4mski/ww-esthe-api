import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Questionnaire } from './questionnaire.entity';

// A kind of consent, e.g. "treatment" or "photos-marketing". Its text lives in ConsentVersion.
@Entity('consent_types')
export class ConsentType {
  @PrimaryGeneratedColumn()
  id: number;

  // Internal identifier (English), e.g. 'treatment', 'personal-data', 'photos-docs', 'photos-marketing'.
  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  // A card cannot be submitted without every required consent accepted.
  @Column()
  required: boolean;

  // NULL = shown for every questionnaire; set = only for that questionnaire
  // (e.g. the treatment consent text differs per treatment).
  @ManyToOne(() => Questionnaire, { nullable: true })
  @JoinColumn({ name: 'questionnaire_id' })
  questionnaire: Questionnaire | null;

  @Column({ name: 'questionnaire_id', type: 'integer', nullable: true })
  questionnaireId: number | null;

  @Column({ name: 'sort_order' })
  sortOrder: number;
}
