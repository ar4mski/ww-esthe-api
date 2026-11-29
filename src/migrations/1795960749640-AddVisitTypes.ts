import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddVisitTypes1795960749640 implements MigrationInterface {
  name = 'AddVisitTypes1795960749640';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // DEFAULT false fills existing rows, so NOT NULL works in one step.
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      ADD "has_visit_type" boolean NOT NULL DEFAULT FALSE
    `);
    // Only permanent makeup distinguishes a first visit from a refresh.
    await queryRunner.query(/* sql */ `
      UPDATE treatments
      SET
        has_visit_type = TRUE
      WHERE
        slug IN (
          'makijaz-permanentny-brwi',
          'makijaz-permanentny-ust'
        )
    `);
    await queryRunner.query(/* sql */ `
      CREATE TYPE "public"."invites_visit_type_enum" AS ENUM('initial', 'refresh')
    `);
    // NULL for treatments without visit types.
    await queryRunner.query(/* sql */ `
      ALTER TABLE "invites"
      ADD "visit_type" "public"."invites_visit_type_enum"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      ALTER TABLE "invites"
      DROP COLUMN "visit_type"
    `);
    await queryRunner.query(/* sql */ `
      DROP TYPE "public"."invites_visit_type_enum"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatments"
      DROP COLUMN "has_visit_type"
    `);
  }
}
