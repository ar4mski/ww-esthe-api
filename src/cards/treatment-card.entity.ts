import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Client } from '../clients/client.entity';
import { Invite } from '../invites/invite.entity';
import { QuestionnaireVersion } from '../questionnaires/questionnaire-version.entity';
import { Treatment } from '../treatments/treatments.entity';
import { type FormAnswers } from './types';

// One card per visit. Never edited by the client after submitting (append-only history).
@Entity('treatment_cards')
export class TreatmentCard {
  @PrimaryGeneratedColumn()
  id: number;

  // One link = one card. OneToOne adds a UNIQUE constraint on invite_id.
  @OneToOne(() => Invite, { nullable: false })
  @JoinColumn({ name: 'invite_id' })
  invite: Invite;

  @Column({ name: 'invite_id' })
  inviteId: number;

  // Copied from the invite on purpose, so the client's history needs no extra join.
  @ManyToOne(() => Client, { nullable: false })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  // Indexed: the client's history is the most common query in the panel.
  @Index('IDX_treatment_cards_client_id')
  @Column({ name: 'client_id' })
  clientId: number;

  @ManyToOne(() => Treatment, { nullable: false })
  @JoinColumn({ name: 'treatment_id' })
  treatment: Treatment;

  @Column({ name: 'treatment_id' })
  treatmentId: number;

  // The exact questions the client saw.
  @ManyToOne(() => QuestionnaireVersion, { nullable: false })
  @JoinColumn({ name: 'questionnaire_version_id' })
  questionnaireVersion: QuestionnaireVersion;

  @Column({ name: 'questionnaire_version_id' })
  questionnaireVersionId: number;

  @Column({ type: 'jsonb' })
  answers: FormAnswers;

  // Signature drawn on screen, as SVG.
  @Column({ type: 'text' })
  signature: string;

  @CreateDateColumn({ name: 'submitted_at', type: 'timestamptz' })
  submittedAt: Date;

  // Wiktoria's part (procedure_form), filled in after the treatment.
  @Column({ name: 'procedure_data', type: 'jsonb', nullable: true })
  procedureData: FormAnswers | null;

  @Column({ name: 'procedure_updated_at', type: 'timestamptz', nullable: true })
  procedureUpdatedAt: Date | null;
}
