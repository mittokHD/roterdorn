# Contributing

## Language

- **English:** documentation, code comments, log messages, test names, commit messages, branch names, pull requests and reviews.
- **German:** everything website visitors and editors see (UI texts, error messages shown to users, emails, page content).
- Existing German domain names stay as they are (`rezension`, `kommentar`, `autor`, routes such as `/buch` or `/suche`). They are part of the database schema, the API and public URLs.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/) in English:

```
<type>(<optional scope>): <description>
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- Scopes (examples): `frontend`, `backend`, `migration`
- Description: imperative, lower case, no trailing period
- Breaking changes: add `!` after the type or scope, or a `BREAKING CHANGE:` footer

Examples:

```
feat(frontend): add genre filter to search page
fix(backend): send approval email only once
docs: translate architecture documentation to English
```
