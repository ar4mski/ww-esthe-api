import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { ConsentVersion } from '../questionnaires/consent-version.entity';
import { TreatmentCard } from './treatment-card.entity';

// The client's decision on one consent version. Optional consents are stored too (accepted = false).
@Entity('signed_consents')
@Unique(['cardId', 'consentVersionId'])
export class SignedConsent {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TreatmentCard, { nullable: false })
  @JoinColumn({ name: 'card_id' })
  card: TreatmentCard;

  @Column({ name: 'card_id' })
  cardId: number;

  @ManyToOne(() => ConsentVersion, { nullable: false })
  @JoinColumn({ name: 'consent_version_id' })
  consentVersion: ConsentVersion;

  @Column({ name: 'consent_version_id' })
  consentVersionId: number;

  @Column()
  accepted: boolean;

  @CreateDateColumn({ name: 'accepted_at', type: 'timestamptz' })
  acceptedAt: Date;
}
