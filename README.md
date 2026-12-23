# Portfolio Manager

[![Continuous Integration](https://github.com/ericksonvergara/portfolio-manager/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/ericksonvergara/portfolio-manager/actions/workflows/ci.yml)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=ericksonvergara_portfolio-manager&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=ericksonvergara_portfolio-manager)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=ericksonvergara_portfolio-manager&metric=coverage)](https://sonarcloud.io/summary/new_code?id=ericksonvergara_portfolio-manager)
[![Release](https://img.shields.io/github/v/release/ericksonvergara/portfolio-manager)](https://github.com/ericksonvergara/portfolio-manager/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A full-stack platform to publish a software developer's portfolio and manage it from a secure admin panel. Visitors browse the projects, the technologies and the profile; the administrator creates and edits the content, reads the contact messages and follows the visits.

Built with **Spring Boot** (hexagonal architecture), **React**, **PostgreSQL** and **Docker**.

![Landing page presentation](docs/images/landing-presentation.png)

> The user interface is in Spanish; the code, the API and this README are in English.

## Features

### Public site

- **Presentation** with the photo, headline, availability badge, downloadable CV and professional indicators (years of experience, published projects, technologies).
- **Technologies** grouped by category, with their logo and level.
- **Projects** with search by name or technology, filters by kind of project and featured projects first; each one has its own detail page with a gallery, links and video.
- **Contact form** that stores the message and notifies the owner by email, with rate limiting and a honeypot against spam.
- Responsive and accessible design (keyboard navigation, visible focus, reduced motion).

![Projects section](docs/images/landing-projects.png)

### Admin panel

- **Dashboard** with portfolio figures, visits (total, today, this month) and the most visited projects.
- **Projects:** create, edit, publish or hide, delete, cover image and gallery, preview before publishing.
- **Technologies** with category and level, and **profile** (summary, social links, photo, CV, availability, career start year).
- **Contact messages**, **audit log** of sensitive operations and **account** (change password).
- JWT authentication with a refresh token in an HttpOnly cookie, session renewal and password recovery by email.

![Admin dashboard](docs/images/admin-dashboard.png)

## Tech stack

| Layer          | Technologies                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Backend        | Java 21, Spring Boot 4.2 (Web, Data JPA, Security, OAuth2 Resource Server), Flyway, springdoc OpenAPI, Gradle                         |
| Frontend       | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, React Hook Form, Axios                                                      |
| Data           | PostgreSQL 17, local file storage for uploads, DB-IP Lite for visit geolocation                                                       |
| Infrastructure | Docker Compose, nginx (reverse proxy and static uploads), Mailpit (local email)                                                       |
| Quality        | JUnit 5, Mockito, Testcontainers (PostgreSQL), JaCoCo, Vitest, Testing Library, Playwright, Postman + Newman, SonarQube Cloud, CodeQL |
| CI/CD          | GitHub Actions (build and test, branch naming, smoke test with Docker and Newman, PR autofill, releases)                              |

## Architecture

```text
             ┌──────────────────────── Docker Compose ────────────────────────┐
 Browser ───▶│ nginx :8081 ──┬──▶ frontend (React build)                      │
             │               ├──▶ backend /api (Spring Boot) ──▶ PostgreSQL   │
             │               └──▶ /uploads (images and CV)      └──▶ Mailpit  │
             └────────────────────────────────────────────────────────────────┘
```

The backend follows a **hexagonal architecture** (ports and adapters):

```text
backend/src/main/java/com/portafolio_manager/backend/
├── domain/          Business rules and entities, without frameworks
├── application/     Use cases (port/in), the ports they need (port/out) and the services
└── infrastructure/  Adapters: REST controllers, JPA persistence, storage, email, security
```

## Getting started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) with Docker Compose.
- Optional, to run the tests outside Docker Compose: Java 21 and Node.js 22 (the backend integration tests still need Docker, for Testcontainers).

### Run it locally

```bash
git clone https://github.com/ericksonvergara/portfolio-manager.git
cd portfolio-manager
cp .env.example .env    # then edit the values: database, JWT_SECRET, initial administrator
docker compose up -d --build
```

| Service                        | URL                                            |
| ------------------------------ | ---------------------------------------------- |
| Portfolio (public site)        | http://localhost:8081                          |
| Admin panel                    | http://localhost:8081/login                    |
| API documentation (Swagger UI) | http://localhost:8081/api/docs/swagger-ui.html |
| Mailpit (emails sent locally)  | http://localhost:8025                          |

- The administrator is created on the first start-up from `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- Generate the JWT secret with `openssl rand -base64 48`.
- `SPRING_FLYWAY_LOCATIONS` in `.env.example` also loads demo content (profile, technologies and projects). Use it only for local development.
- Every variable is documented in [`.env.example`](.env.example).

## Tests and quality

```bash
# Backend: unit and integration tests (PostgreSQL in Testcontainers), with the JaCoCo coverage report
cd backend && ./gradlew test

# Frontend: unit and component tests, lint, formatting and type-checked build
cd frontend && npm ci && npm test && npm run lint && npm run format:check && npm run build

# API: the Postman collection against the running stack
npx newman run postman/portfolio-manager.postman_collection.json \
  --environment postman/portfolio-manager-local.postman_environment.json \
  --env-var "adminEmail=<admin email>" --env-var "adminPassword=<admin password>"
```

Every pull request runs the build and the tests of both applications, a smoke test that starts the whole stack with Docker Compose and runs the Postman collection, and the SonarQube Cloud quality gate.

## Workflow

- Work happens in `feature/`, `fix/`, `chore/` or `docs/` branches, merged into `develop` through pull requests; `develop` is promoted to `qa` and released from `qa` to `main`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(HU034): show the professional indicators`.
- Each release is an annotated tag (`vX.Y.Z`) that publishes a GitHub release with its notes.
- The backlog lives in a GitHub Project with one milestone per sprint.

Details in [CONTRIBUTING.md](CONTRIBUTING.md) and in [`docs/github/`](docs/github/).

## Documentation

The project documentation is in Spanish:

- [General specification](docs/Portafolio.md)
- [User stories](docs/user_story.md) and [technical backlog](docs/technical_backlog.md)
- [Sprint roadmap](docs/Sprint_Development_Roadmap.md)
- [GitHub Project, labels, milestones and branching strategy](docs/github/)
- [Deployment on a home lab](docs/deploy/01-homelab.md)

## License

[MIT](LICENSE) © Erickson Vergara
