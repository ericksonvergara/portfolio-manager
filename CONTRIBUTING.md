# Contributing

Portfolio Manager is a personal project, but bug reports, ideas and pull requests are welcome.

## Before you start

- Look at the [open issues](https://github.com/ericksonvergara/portfolio-manager/issues) to avoid duplicates.
- For anything bigger than a small fix, open an issue first so the change can be discussed.
- Security problems are not reported in public issues: see [SECURITY.md](SECURITY.md).

## Development setup

Follow [Getting started](README.md#getting-started) in the README. In short: copy `.env.example` to `.env`, adjust it and run `docker compose up -d --build`.

## Branches

Branch from `develop` and open the pull request against `develop`. Names follow `<type>/<ID>-<short-description>` in lowercase ASCII:

| Type                           | Use                                                          | Example                                           |
| ------------------------------ | ------------------------------------------------------------ | ------------------------------------------------- |
| `feature/`                     | A user or technical story                                    | `feature/HU034-mostrar-indicadores-profesionales` |
| `fix/`                         | A defect of a story                                          | `fix/HU032-evitar-salto-de-linea-en-el-menu`      |
| `chore/`, `refactor/`, `docs/` | Maintenance, refactoring, documentation (the ID is optional) | `chore/resolver-incidencias-sonarqube`            |

`develop` is promoted to `qa` and released from `qa` to `main`; only `hotfix/` branches go straight to `main`. A workflow checks the names and the promotion flow. The full strategy is in [docs/github/06-branching-strategy.md](docs/github/06-branching-strategy.md).

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/) in English, in the imperative:

```text
feat(HU034): show the professional indicators
fix(HU032): keep the header links on one line
chore: resolve the pre-existing SonarQube issues
```

## Pull requests

1. Keep one story or fix per pull request, complete: backend, frontend, tests and, for API changes, the Postman collection (`postman/`).
2. Run the checks before pushing:

   ```bash
   cd backend && ./gradlew test
   cd frontend && npm test && npm run lint && npm run format:check && npm run build
   ```

3. Fill in the pull request template. Part of it is completed automatically when the pull request is opened.
4. The pull request needs every check green (build and tests, branch name, Docker smoke test with Newman, SonarQube Cloud quality gate) before it is merged.

## Code style

- **Backend:** hexagonal architecture. Business rules go in `domain`, use cases in `application`, and frameworks only in `infrastructure`. Database changes are new Flyway migrations, never edits of applied ones.
- **Frontend:** TypeScript, ESLint and Prettier; accessible markup (labels, roles, visible focus).
- Code, comments and identifiers in English; texts shown to users in Spanish.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) and that you follow the [Code of Conduct](CODE_OF_CONDUCT.md).
