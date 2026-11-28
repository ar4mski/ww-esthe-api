import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInvites1795858718215 implements MigrationInterface {
  name = 'CreateInvites1795858718215';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      CREATE TABLE "invites" (
        "id" SERIAL NOT NULL,
        "client_id" integer NOT NULL,
        "treatment_id" integer NOT NULL,
        "token_hash" character varying NOT NULL,
        "verify_attempts" integer NOT NULL DEFAULT '0',
        "used_at" TIMESTAMP WITH TIME ZONE,
        "revoked_at" TIMESTAMP WITH TIME ZONE,
        "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_0843131f4ae91435709527a4f18" UNIQUE ("token_hash"),
        CONSTRAINT "PK_aa52e96b44a714372f4dd31a0af" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "invites"
      ADD CONSTRAINT "FK_d2567ba2072d331e19f036c98cc" FOREIGN KEY ("client_id") REFERENCES "clients" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "invites"
      ADD CONSTRAINT "FK_efd9616e9a3d904faa6f101f2bc" FOREIGN KEY ("treatment_id") REFERENCES "treatments" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      ALTER TABLE "invites"
      DROP CONSTRAINT "FK_efd9616e9a3d904faa6f101f2bc"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "invites"
      DROP CONSTRAINT "FK_d2567ba2072d331e19f036c98cc"
    `);
    await queryRunner.query(/* sql */ `DROP TABLE "invites"`);
  }
}
