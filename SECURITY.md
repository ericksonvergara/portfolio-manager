# Security Policy

## Supported versions

Only the latest release receives security fixes.

| Version        | Supported |
| -------------- | --------- |
| Latest release | Yes       |
| Older releases | No        |

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report them privately through GitHub: go to the [Security tab](https://github.com/ericksonvergara/portfolio-manager/security) of the repository and choose **Report a vulnerability**. Include:

- what is affected (endpoint, page or component) and the version or commit;
- the steps to reproduce it, or a proof of concept;
- the impact you expect.

You will receive an answer within 7 days. Confirmed problems are fixed in a new release, and the report is credited unless you prefer otherwise.

## Security measures in place

- JWT access tokens that expire after 15 minutes, and refresh tokens in HttpOnly, SameSite=Strict cookies.
- Passwords stored with BCrypt; rate limiting on the contact form.
- Uploads validated by extension, declared type, real content and size, and stored with random names.
- Audit log of sensitive operations (logins, project changes, password and CV changes).
- Dependency updates with Dependabot, and static analysis with CodeQL and SonarQube Cloud on every pull request.
