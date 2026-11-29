import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddQuestionnaires1795957581601 implements MigrationInterface {
  name = 'AddQuestionnaires1795957581601';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      CREATE TABLE "questionnaires" (
        "id" SERIAL NOT NULL,
        "slug" character varying NOT NULL,
        "name" character varying NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_157917dccb6a31380ca4ab1a4ea" UNIQUE ("slug"),
        CONSTRAINT "PK_a01d7cdea895ed9796b29233610" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(/* sql */ `
      CREATE TABLE "questionnaire_versions" (
        "id" SERIAL NOT NULL,
        "questionnaire_id" integer NOT NULL,
        "version" integer NOT NULL,
        "client_form" jsonb NOT NULL,
        "procedure_form" jsonb NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_85be9d596c69808ff93ee70764b" UNIQUE ("questionnaire_id", "version"),
        CONSTRAINT "PK_9c479103f1b00bf6755ffd1f3d2" PRIMARY KEY ("id")
      )
    `);
    // Expand: the column allows NULL first, so the 7 existing treatments still fit.
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      ADD "questionnaire_id" integer
    `);

    // Questionnaires the existing treatments point to (versions with questions come in a separate migration).
    await queryRunner.query(/* sql */ `
      INSERT INTO
        questionnaires (slug, name)
      VALUES
        ('pmu', 'Makijaż permanentny (brwi i usta)'),
        ('lip-modeling', 'Modelowanie ust'),
        ('mesotherapy', 'Mezoterapia igłowa i mikroigłowa'),
        ('tissue-stimulators', 'Stymulatory tkankowe'),
        ('rf-microneedling', 'Radiofrekwencja mikroigłowa'),
        (
          'laser-brow-removal',
          'Laserowe usuwanie makijażu permanentnego brwi'
        )
    `);

    // Migrate: fill the new column for existing rows.
    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        questionnaire_id = (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug = 'pmu'
        )
      WHERE
        slug IN (
          'makijaz-permanentny-brwi',
          'makijaz-permanentny-ust'
        )
    `);
    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        questionnaire_id = (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug = 'lip-modeling'
        )
      WHERE
        slug = 'modelowanie-ust'
    `);
    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        questionnaire_id = (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug = 'mesotherapy'
        )
      WHERE
        slug = 'mezoterapia-mikroiglowa'
    `);
    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        questionnaire_id = (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug = 'tissue-stimulators'
        )
      WHERE
        slug = 'stymulatory-tkankowe'
    `);

    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        questionnaire_id = (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug = 'rf-microneedling'
        )
      WHERE
        slug = 'rf-radiofrekwencja'
    `);
    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        questionnaire_id = (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug = 'laser-brow-removal'
        )
      WHERE
        slug = 'laserowe-usuwanie-brwi'
    `);

    // Contract: every treatment has a questionnaire now, so tighten the rule.
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      ALTER COLUMN "questionnaire_id"
      SET NOT NULL
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      ADD CONSTRAINT "FK_fcdac832bb0d614fb5ce8d08469" FOREIGN KEY ("questionnaire_id") REFERENCES "questionnaires" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "questionnaire_versions"
      ADD CONSTRAINT "FK_21997d5dc0c3a12b719940014c8" FOREIGN KEY ("questionnaire_id") REFERENCES "questionnaires" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      ALTER TABLE "questionnaire_versions"
      DROP CONSTRAINT "FK_21997d5dc0c3a12b719940014c8"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      DROP CONSTRAINT "FK_fcdac832bb0d614fb5ce8d08469"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      DROP COLUMN "questionnaire_id"
    `);
    await queryRunner.query(/* sql */ `DROP TABLE "questionnaire_versions"`);
    await queryRunner.query(/* sql */ `DROP TABLE "questionnaires"`);
  }
}
