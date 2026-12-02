import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTreatmentCards1796213590078 implements MigrationInterface {
  name = 'AddTreatmentCards1796213590078';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // One card per visit; UNIQUE (REL_…) on invite_id makes invite → card 1:1.
    await queryRunner.query(/* sql */ `
      CREATE TABLE "treatment_cards" (
        "id" SERIAL NOT NULL,
        "invite_id" integer NOT NULL,
        "client_id" integer NOT NULL,
        "treatment_id" integer NOT NULL,
        "questionnaire_version_id" integer NOT NULL,
        "answers" jsonb NOT NULL,
        "signature" text NOT NULL,
        "submitted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "procedure_data" jsonb,
        "procedure_updated_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "REL_d46fee9ef1a9101b9f7b589863" UNIQUE ("invite_id"),
        CONSTRAINT "PK_0c16b6cc53e7d24b7ee587f8a49" PRIMARY KEY ("id")
      )
    `);
    // One decision per consent version on a card (optional ones stored as accepted = false).
    await queryRunner.query(/* sql */ `
      CREATE TABLE "signed_consents" (
        "id" SERIAL NOT NULL,
        "card_id" integer NOT NULL,
        "consent_version_id" integer NOT NULL,
        "accepted" boolean NOT NULL,
        "accepted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_2dc3e8712f9c38575169f3a520c" UNIQUE ("card_id", "consent_version_id"),
        CONSTRAINT "PK_e691a7662d7b616948e712ec958" PRIMARY KEY ("id")
      )
    `);
    // Foreign keys. Postgres does not index them automatically.
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      ADD CONSTRAINT "FK_d46fee9ef1a9101b9f7b5898630" FOREIGN KEY ("invite_id") REFERENCES "invites" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      ADD CONSTRAINT "FK_7554440b92c45b1b2b174fdf86a" FOREIGN KEY ("client_id") REFERENCES "clients" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      ADD CONSTRAINT "FK_1d94ba49c88b13bdaea2156666c" FOREIGN KEY ("treatment_id") REFERENCES "treatments" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      ADD CONSTRAINT "FK_520f151c61d63c10157af0e55fe" FOREIGN KEY ("questionnaire_version_id") REFERENCES "questionnaire_versions" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "signed_consents"
      ADD CONSTRAINT "FK_6052e8e353882a45570aa1ea919" FOREIGN KEY ("card_id") REFERENCES "treatment_cards" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "signed_consents"
      ADD CONSTRAINT "FK_8e4f85574876f2648b708623aa0" FOREIGN KEY ("consent_version_id") REFERENCES "consent_versions" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    // The client's history (WHERE client_id = …) is the most common query in the panel.
    await queryRunner.query(/* sql */ `
      CREATE INDEX "IDX_treatment_cards_client_id" ON "treatment_cards" ("client_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      DROP INDEX "IDX_treatment_cards_client_id"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "signed_consents"
      DROP CONSTRAINT "FK_8e4f85574876f2648b708623aa0"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "signed_consents"
      DROP CONSTRAINT "FK_6052e8e353882a45570aa1ea919"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      DROP CONSTRAINT "FK_520f151c61d63c10157af0e55fe"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      DROP CONSTRAINT "FK_1d94ba49c88b13bdaea2156666c"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      DROP CONSTRAINT "FK_7554440b92c45b1b2b174fdf86a"
    `);
    await queryRunner.query(/* sql */ `
      ALTER TABLE "treatment_cards"
      DROP CONSTRAINT "FK_d46fee9ef1a9101b9f7b5898630"
    `);
    await queryRunner.query(/* sql */ `DROP TABLE "signed_consents"`);
    await queryRunner.query(/* sql */ `DROP TABLE "treatment_cards"`);
  }
}
