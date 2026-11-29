import { MigrationInterface, QueryRunner } from 'typeorm';

// Remaining treatments from the website price list (/cennik).
// Prices come from the price list; durations are estimates — to be confirmed with Wiktoria.
// Questionnaire assignment to confirm with Wiktoria:
// - all peels share one questionnaire,
// - hyaluronidase uses the lip modeling questionnaire (it dissolves lip filler).
export class AddRemainingTreatments1795959251079 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      INSERT INTO
        questionnaires (slug, name)
      VALUES
        ('lipolysis', 'Lipoliza podbródka'),
        ('peels', 'Peelingi')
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
      SELECT
        t.slug,
        t.name,
        t.price_min_cents,
        t.price_max_cents,
        t.duration_min_minutes,
        t.duration_max_minutes,
        q.id
      FROM
        (
          VALUES
            (
              'lipoliza-podbrodka',
              'Lipoliza podbródka',
              35000,
              NULL::integer,
              30,
              45,
              'lipolysis'
            ),
            (
              'peeling-chemiczny',
              'Peeling chemiczny',
              15000,
              15000,
              30,
              45,
              'peels'
            ),
            (
              'peeling-weglowy',
              'Peeling węglowy',
              25000,
              25000,
              30,
              45,
              'peels'
            ),
            (
              'retix-c',
              'Retix C – maska (retinol + witamina C)',
              20000,
              20000,
              30,
              45,
              'peels'
            ),
            (
              'hialuronidaza',
              'Hialuronidaza',
              30000,
              70000,
              15,
              30,
              'lip-modeling'
            )
        ) AS t (
          slug,
          name,
          price_min_cents,
          price_max_cents,
          duration_min_minutes,
          duration_max_minutes,
          questionnaire_slug
        )
        JOIN questionnaires q ON q.slug = t.questionnaire_slug
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      DELETE FROM treatments
      WHERE
        slug IN (
          'lipoliza-podbrodka',
          'peeling-chemiczny',
          'peeling-weglowy',
          'retix-c',
          'hialuronidaza'
        )
    `);
    await queryRunner.query(/* sql */ `
      DELETE FROM questionnaires
      WHERE
        slug IN ('lipolysis', 'peels')
    `);
  }
}
