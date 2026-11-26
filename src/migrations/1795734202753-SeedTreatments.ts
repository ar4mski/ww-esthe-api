import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedTreatments1795734202753 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO treatments
        (slug, name, price_min_cents, price_max_cents, duration_min_minutes, duration_max_minutes)
      VALUES
        ('makijaz-permanentny-brwi', 'Makijaż permanentny brwi', 80000, 80000, 120, 180),
        ('modelowanie-ust', 'Modelowanie ust', 70000, 70000, 50, 50),
        ('makijaz-permanentny-ust', 'Makijaż permanentny ust', 80000, 80000, 120, 180),
        ('mezoterapia-mikroiglowa', 'Mezoterapia igłowa i mikroigłowa', 35000, 60000, 60, 90),
        ('stymulatory-tkankowe', 'Stymulatory tkankowe', 35000, 90000, 50, 50),
        ('rf-radiofrekwencja', 'Radiofrekwencja mikroigłowa', 35000, 70000, 60, 90),
        ('laserowe-usuwanie-brwi', 'Laserowe usuwanie makijażu permanentnego brwi', 20000, NULL, 15, 30)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM treatments
      WHERE slug IN (
        'makijaz-permanentny-brwi',
        'modelowanie-ust',
        'makijaz-permanentny-ust',
        'mezoterapia-mikroiglowa',
        'stymulatory-tkankowe',
        'rf-radiofrekwencja',
        'laserowe-usuwanie-brwi'
      )
    `);
  }
}
