# ww-esthe-api

Backend for the pre-treatment client form of **Wiktoria Warylak Esthe**, a beauty and aesthetic medicine studio in Szczecin, Poland ([website repo](https://github.com/ar4mski/ww-esthe)).

Before a treatment, a client opens a personal link, fills in a health questionnaire for that treatment and signs the required consents online, instead of on paper at the studio. The studio owner reviews the completed form in an admin panel before the visit.

> **Status:** work in progress. Only the `treatments` module exists today; the rest of the flow below is planned.

## How it works (planned)

1. The client books a visit (Booksy).
2. The owner creates a form link for that treatment in the admin panel. The link carries a single-use token that expires after a few days, so clients need no account.
3. The client fills in the questionnaire for the treatment (permanent makeup, tissue stimulators and laser have different questions).
4. The client signs the consents. The exact consent version, the time and the signature are stored.
5. The owner sees the form in the panel and can download it as a PDF.

The form UI will live on the website (Next.js, `/karta/[token]`) and call this API.

## Tech stack

- [NestJS](https://nestjs.com) and TypeScript (strict mode)
- Jest (unit and e2e tests with supertest), oxlint, Prettier
- Planned: PostgreSQL, Docker Compose, OpenAPI (`@nestjs/swagger`)

## Getting started

Requires Node.js 24.

```bash
npm install
npm run start:dev
```

The API listens on [http://localhost:3000](http://localhost:3000) (`PORT` to change it).

| Script               | Description                        |
| -------------------- | ---------------------------------- |
| `npm run start:dev`  | Development server with watch mode |
| `npm run build`      | Production build                   |
| `npm run start:prod` | Run the production build           |
| `npm test`           | Unit tests                         |
| `npm run test:e2e`   | End-to-end tests                   |
| `npm run lint`       | Lint with oxlint                   |
| `npm run format`     | Format with Prettier               |

## API

| Method | Path                | Description                                 |
| ------ | ------------------- | ------------------------------------------- |
| `GET`  | `/treatments`       | List treatments                             |
| `GET`  | `/treatments/:slug` | One treatment; `404` if the slug is unknown |

Prices are stored in cents (1/100 PLN, i.e. grosze) as integers, to avoid floating-point rounding errors.

## Data privacy

The questionnaire collects health data, a special category of personal data under the GDPR. Development uses fictional data only. Before real clients use the service it needs encryption of stored answers, hosting in the EU, access limited to the studio owner, a defined retention period and a privacy notice reviewed by a lawyer.

## Roadmap

- [x] Project setup, `treatments` module
- [ ] PostgreSQL with Docker Compose, migrations and seed data
- [ ] Form links: single-use, hashed tokens with expiry
- [ ] Questionnaire submission and signed consents in one transaction
- [ ] Admin panel API: JWT authentication, guards, rate limiting
- [ ] OpenAPI docs, logging, e2e tests of the main flow
- [ ] Form UI on the website with an on-screen signature
- [ ] PDF export, Dockerfile, health checks, deployment
