import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { ConsentType } from './consent-type.entity';

// Immutable text of a consent. A change in wording = a new version.
@Entity('consent_versions')
@Unique(['consentTypeId', 'version'])
export class ConsentVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ConsentType, { nullable: false })
  @JoinColumn({ name: 'consent_type_id' })
  consentType: ConsentType;

  @Column({ name: 'consent_type_id' })
  consentTypeId: number;

  @Column()
  version: number;

  // Full text the client saw and accepted.
  @Column({ type: 'text' })
  content: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
