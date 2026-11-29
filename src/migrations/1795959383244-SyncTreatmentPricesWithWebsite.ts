import { MigrationInterface, QueryRunner } from 'typeorm';

// The website price list (/cennik) is the source of truth for prices.
// Rule: min = lowest price in the category, max = highest; max is NULL when any price is "od …" (open-ended).
export class SyncTreatmentPricesWithWebsite1795959383244 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      UPDATE treatments t
      SET
        price_min_cents = p.price_min_cents,
        price_max_cents = p.price_max_cents
      FROM
        (
          VALUES
            ('makijaz-permanentny-brwi', 20000, 80000), -- correction 200, refresh 600, full 800
            ('makijaz-permanentny-ust', 20000, 80000), -- correction 200, refresh 600, full 800
            ('mezoterapia-mikroiglowa', 30000, NULL::integer), -- "od 300 zł" … 450
            ('stymulatory-tkankowe', 45000, NULL::integer), -- "od 450 zł", "od 500 zł"
            ('rf-radiofrekwencja', 45000, 60000), -- 450 … 600
            ('laserowe-usuwanie-brwi', 20000, 20000) -- 1 session 200
        ) AS p (slug, price_min_cents, price_max_cents)
      WHERE
        t.slug = p.slug
    `);
  }

  // Restores the prices from SeedTreatments.
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(/* sql */ `
      UPDATE treatments t
      SET
        price_min_cents = p.price_min_cents,
        price_max_cents = p.price_max_cents
      FROM
        (
          VALUES
            ('makijaz-permanentny-brwi', 80000, 80000),
            ('makijaz-permanentny-ust', 80000, 80000),
            ('mezoterapia-mikroiglowa', 35000, 60000),
            ('stymulatory-tkankowe', 35000, 90000),
            ('rf-radiofrekwencja', 35000, 70000),
            ('laserowe-usuwanie-brwi', 20000, NULL::integer)
        ) AS p (slug, price_min_cents, price_max_cents)
      WHERE
        t.slug = p.slug
    `);
  }
}
