-- SQL playground: the same fictional data as on the whiteboard "Tabele z danymi".
-- Lives in its own schema, so it never clashes with the app's real tables.
-- Load:  docker compose exec -T db psql -U wwesthe -d wwesthe < sql-playground/seed.sql
-- Then:  docker compose exec db psql -U wwesthe -d wwesthe
--        SET search_path TO playground;

DROP SCHEMA IF EXISTS playground CASCADE;
CREATE SCHEMA playground;
SET search_path TO playground;

CREATE TABLE clients (
  id          integer PRIMARY KEY,
  first_name  text NOT NULL,
  last_name   text NOT NULL,
  phone       text,
  allergies   text,
  notes       text
);

CREATE TABLE treatments (
  id            integer PRIMARY KEY,
  slug          text NOT NULL UNIQUE,
  name          text NOT NULL,
  price_grosze  integer NOT NULL
);

CREATE TABLE questionnaire_templates (
  id            integer PRIMARY KEY,
  treatment_id  integer NOT NULL REFERENCES treatments(id),
  version       integer NOT NULL,
  questions     text NOT NULL
);

CREATE TABLE consent_versions (
  id       integer PRIMARY KEY,
  name     text NOT NULL,
  version  integer NOT NULL
);

CREATE TABLE form_invites (
  id            integer PRIMARY KEY,
  token_hash    text NOT NULL UNIQUE,
  client_id     integer NOT NULL REFERENCES clients(id),
  treatment_id  integer NOT NULL REFERENCES treatments(id),
  expires_at    date NOT NULL,
  used_at       date,
  revoked_at    date
);

CREATE TABLE treatment_cards (
  id            integer PRIMARY KEY,
  client_id     integer NOT NULL REFERENCES clients(id),
  treatment_id  integer NOT NULL REFERENCES treatments(id),
  invite_id     integer NOT NULL UNIQUE REFERENCES form_invites(id),
  template_id   integer NOT NULL REFERENCES questionnaire_templates(id),
  submitted_at  date NOT NULL
);

CREATE TABLE signed_consents (
  id                  integer PRIMARY KEY,
  card_id             integer NOT NULL REFERENCES treatment_cards(id),
  consent_version_id  integer NOT NULL REFERENCES consent_versions(id),
  signed_at           date NOT NULL
);

INSERT INTO clients VALUES
  (12, 'Anna', 'Kowalska',   '600 100 200', 'lateks',  'woli terminy rano'),
  (13, 'Ewa',  'Nowak',      '600 100 300', NULL,      NULL),
  (14, 'Ola',  'Wiśniewska', '600 100 400', 'orzechy', NULL);

INSERT INTO treatments VALUES
  (1, 'brwi-pmu',        'Makijaż permanentny brwi', 80000),
  (3, 'modelowanie-ust', 'Modelowanie ust',          70000),
  (5, 'stymulatory',     'Stymulatory tkankowe',     35000);

INSERT INTO questionnaire_templates VALUES
  (4, 3, 1, 'ciaza, leki'),
  (5, 3, 2, 'ciaza, leki, alergie'),
  (8, 5, 1, 'ciaza, choroby');

INSERT INTO consent_versions VALUES
  (6, 'Zgoda na zabieg',  2),
  (7, 'Zgoda na zabieg',  3),
  (9, 'Zgoda na zdjęcia', 1);

INSERT INTO form_invites VALUES
  (30, 'e04b', 12, 5, '2026-10-15', '2026-10-10', NULL),
  (40, 'a91c', 12, 3, '2026-12-01', NULL,         '2026-11-25'),
  (41, '7d3a', 12, 3, '2026-12-03', '2026-11-27', NULL),
  (42, 'c2e8', 13, 1, '2026-12-02', NULL,         NULL),
  (43, '5f0b', 14, 5, '2026-12-04', '2026-11-28', NULL);

INSERT INTO treatment_cards VALUES
  (71, 12, 5, 30, 8, '2026-10-10'),
  (88, 12, 3, 41, 5, '2026-11-27'),
  (90, 14, 5, 43, 8, '2026-11-28');

INSERT INTO signed_consents VALUES
  (120, 71, 6, '2026-10-10'),
  (140, 88, 7, '2026-11-27'),
  (141, 88, 9, '2026-11-27'),
  (150, 90, 7, '2026-11-28');
