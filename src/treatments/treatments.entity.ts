import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('treatments')
export class Treatment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  @Column({ name: 'price_min_cents', type: 'integer' })
  priceMinCents: number;

  @Column({ name: 'price_max_cents', type: 'integer', nullable: true })
  priceMaxCents: number | null;

  @Column({ name: 'duration_min_minutes' })
  durationMinMinutes: number;

  @Column({ name: 'duration_max_minutes' })
  durationMaxMinutes: number;
}
