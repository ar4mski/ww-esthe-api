import { MigrationInterface, QueryRunner } from 'typeorm';

// BTX is named the same way as on the website price list (/cennik).
// Prices come from the price list (Lip Flip 350 zł … 2 areas / bruxism 700 zł).
// Duration is an estimate — to be confirmed with Wiktoria.
export class AddBtxTreatment1795959103233 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      INSERT INTO
        questionnaires (slug, name)
      VALUES
        ('botulinum-toxin', 'BTX')
    `);
    await queryRunner.query(/* sql */ `
      INSERT INTO
        treatments (
          slug,
          name,
          price_min_cents,
          price_max_cents,
          duration_min_minutes,
          duration_max_minutes,
          questionnaire_id
        )
      VALUES
        (
          'btx',
          'BTX',
          35000,
          70000,
          15,
          30,
          (
            SELECT
              id
            FROM
              questionnaires
            WHERE
              slug = 'botulinum-toxin'
          )
        )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      DELETE FROM treatments
      WHERE
        slug = 'btx'
    `);
    await queryRunner.query(/* sql */ `
      DELETE FROM questionnaires
      WHERE
        slug = 'botulinum-toxin'
    `);
  }
}
