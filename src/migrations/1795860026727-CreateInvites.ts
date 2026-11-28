import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInvites1795860026727 implements MigrationInterface {
  name = 'CreateInvites1795860026727';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "invites" ADD "appointment_at" TIMESTAMP WITH TIME ZONE NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "invites" DROP COLUMN "appointment_at"`,
    );
  }
}
