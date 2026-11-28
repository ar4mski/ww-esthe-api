import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTreatments1795732851184 implements MigrationInterface {
  name = 'CreateTreatments1795732851184';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      CREATE TABLE "treatments" (
        "id" SERIAL NOT NULL,
        "slug" character varying NOT NULL,
        "name" character varying NOT NULL,
        "price_min_cents" integer NOT NULL,
        "price_max_cents" integer,
        "duration_min_minutes" integer NOT NULL,
        "duration_max_minutes" integer NOT NULL,
        CONSTRAINT "UQ_a09dd5b023b8ee2eaf6c1310d6d" UNIQUE ("slug"),
        CONSTRAINT "PK_133f26d52c70b9fa3c2dbb3c89e" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "treatments"`);
  }
}
