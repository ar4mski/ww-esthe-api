import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddConsents1795962344541 implements MigrationInterface {
  name = 'AddConsents1795962344541';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      CREATE TABLE "consent_types" (
        "id" SERIAL NOT NULL,
        "code" character varying NOT NULL,
        "name" character varying NOT NULL,
        "required" boolean NOT NULL,
        "questionnaire_id" integer,
        "sort_order" integer NOT NULL,
        CONSTRAINT "UQ_31b36eb99387c1914848b963d63" UNIQUE ("code"),
        CONSTRAINT "PK_2fe7cba226983b68d8846b16d61" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(/* sql */ `
      CREATE TABLE "consent_versions" (
        "id" SERIAL NOT NULL,
        "consent_type_id" integer NOT NULL,
        "version" integer NOT NULL,
        "content" text NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_c05dd88518af725a8e26c783a3d" UNIQUE ("consent_type_id", "version"),
        CONSTRAINT "PK_f11e8982dbcf6f1693771253930" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "consent_types"
      ADD CONSTRAINT "FK_c6627266dc92861d766a7683e39" FOREIGN KEY ("questionnaire_id") REFERENCES "questionnaires" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "consent_versions"
      ADD CONSTRAINT "FK_6bf0c8eee5b534eb2cb4fc01ca0" FOREIGN KEY ("consent_type_id") REFERENCES "consent_types" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      ALTER TABLE "consent_versions"
      DROP CONSTRAINT "FK_6bf0c8eee5b534eb2cb4fc01ca0"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "consent_types"
      DROP CONSTRAINT "FK_c6627266dc92861d766a7683e39"
    `);
    await queryRunner.query(/* sql */ `DROP TABLE "consent_versions"`);
    await queryRunner.query(/* sql */ `DROP TABLE "consent_types"`);
  }
}
