import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { type QuestionnaireForm } from './types';
import { Questionnaire } from './questionnaire.entity';

@Entity('questionnaire_versions')
@Unique(['questionnaireId', 'version'])
export class QuestionnaireVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Questionnaire, { nullable: false })
  @JoinColumn({ name: 'questionnaire_id' })
  questionnaire: Questionnaire;

  @Column({ name: 'questionnaire_id' })
  questionnaireId: number;

  @Column()
  version: number;

  @Column({ name: 'client_form', type: 'jsonb' })
  clientForm: QuestionnaireForm;

  @Column({ name: 'procedure_form', type: 'jsonb' })
  procedureForm: QuestionnaireForm;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
