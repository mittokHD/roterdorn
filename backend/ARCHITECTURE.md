# Backend — Architecture & Documentation

**Framework:** Strapi v5 (headless CMS)  
**Language:** TypeScript  
**Database:** PostgreSQL 16  
**Runtime:** Node.js (Docker container)

---

## Folder Structure

```
backend/
├── config/                     # Strapi core configuration
│   ├── database.ts             # PostgreSQL connection
│   ├── server.ts               # Host, port, app keys
│   ├── admin.ts                # Admin panel configuration
│   ├── api.ts                  # REST API defaults
│   ├── plugins.ts              # Plugin configuration
│   └── middlewares.ts          # Middleware stack
│
├── src/
│   ├── index.ts                # Bootstrap & register hooks
│   │
│   ├── api/                    # Content type definitions (MVC)
│   │   ├── rezension/
│   │   │   ├── controllers/rezension.ts
│   │   │   ├── services/rezension.ts
│   │   │   ├── routes/rezension.ts
│   │   │   └── content-types/rezension/schema.json
│   │   ├── kommentar/
│   │   │   ├── controllers/kommentar.ts
│   │   │   ├── services/kommentar.ts
│   │   │   ├── routes/kommentar.ts
│   │   │   ├── content-types/kommentar/schema.json
│   │   │   └── content-types/kommentar/lifecycles.ts  # Email on approval
│   │   ├── autor/
│   │   │   ├── controllers/autor.ts
│   │   │   ├── services/autor.ts
│   │   │   ├── routes/autor.ts
│   │   │   └── content-types/autor/schema.json
│   │   └── genre/
│   │       ├── controllers/genre.ts
│   │       ├── services/genre.ts
│   │       ├── routes/genre.ts
│   │       └── content-types/genre/schema.json
│   │
│   ├── components/             # Dynamic Zone components
│   │   └── details/
│   │       ├── book-details.json
│   │       ├── movie-details.json
│   │       ├── game-details.json
│   │       ├── music-details.json
│   │       └── event-details.json
│   │
│   └── admin/                  # Admin panel customizations
│       ├── app.tsx
│       └── tsconfig.json
│
├── public/
│   └── robots.txt
│
├── Dockerfile.dev              # Development image
├── package.json
└── tsconfig.json
```

---

## Architecture Principle

The backend follows the **Strapi v5 MVC pattern**. Each content type consists of four parts:

```
Content type (e.g. Rezension)
├── schema.json      → Database schema & field types
├── controller.ts    → HTTP request handler
├── service.ts       → Business logic (DB access)
└── routes.ts        → URL routing
```

Controllers, services and routes use Strapi factory functions and contain **no custom logic** — they delegate entirely to the Strapi defaults:

```ts
// Typical pattern in all controllers, services and routes
import { factories } from '@strapi/strapi';
export default factories.createCoreController('api::rezension.rezension');
export default factories.createCoreService('api::rezension.rezension');
export default factories.createCoreRouter('api::rezension.rezension');
```

**Extensions** are made by passing the factory function an object with overridden methods:

```ts
export default factories.createCoreController('api::rezension.rezension', ({ strapi }) => ({
  async find(ctx) {
    const result = await super.find(ctx);
    return result;
  },
}));
```

---

## Database Schema

### Entity relationship overview

```
Rezension ──────── Autor        (manyToOne)
Rezension ──────── Genre[]      (manyToMany)
Rezension ──────── Kommentar[]  (oneToMany)
Kommentar ──────── User         (manyToOne, via users-permissions plugin)
Rezension ──────── Details[]    (Dynamic Zone: 5 component types)
```

---

### Content type: Rezension (review)

The central entity of the platform. Represents a review of a work.

**File:** `src/api/rezension/content-types/rezension/schema.json`

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | String | ✅ | Review title |
| `slug` | UID (→ title) | ❌ | URL slug, unique |
| `content` | RichText | ❌ | Full text (HTML) |
| `cover` | Media (single) | ❌ | Cover image |
| `rating` | Decimal (0–10) | ❌ | Rating |
| `type` | Enumeration | ✅ | `Buch \| Film \| Musik \| Spiel \| Event` |
| `details` | Dynamic Zone | ❌ | Type-specific metadata (5 components) |
| `extraDetails` | JSON | ❌ | Extensible key-value metadata (filled by the admin frontend) |
| `affiliateLinks` | JSON | ❌ | List of affiliate links with label and URL |
| `autor` | Relation → Autor | ❌ | Author of the review (manyToOne) |
| `genres` | Relation → Genre[] | ❌ | Assigned genres (manyToMany) |
| `kommentare` | Relation → Kommentar[] | ❌ | User comments (oneToMany) |

**Draft & Publish:** enabled — reviews are only publicly visible after being published explicitly.

**`extraDetails` format** (JSON):
```json
[
  { "label": "Darsteller", "values": [{ "label": "Max Muster" }] },
  { "label": "Trailer",    "values": [{ "label": "https://...", "href": "https://..." }] }
]
```

**`affiliateLinks` format** (JSON):
```json
[
  { "label": "Bei Amazon kaufen", "url": "https://amazon.de/...", "provider": "Amazon" }
]
```

**Dynamic Zone `details`** — supported components:

| Component | `__component` | Fields |
|---|---|---|
| Book details | `details.book-details` | isbn, pages, publisher, publishedDate |
| Movie details | `details.movie-details` | fsk (enum), duration, director, releaseYear |
| Game details | `details.game-details` | platform, developer, publisher, releaseYear |
| Music details | `details.music-details` | artist, label, tracks, releaseYear |
| Event details | `details.event-details` | location, eventDate, organizer |

---

### Content type: Kommentar (comment)

User comments on a review, with moderation.

**File:** `src/api/kommentar/content-types/kommentar/schema.json`

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | String | ✅ | Display name (snapshot, since usernames can change) |
| `text` | Text | ✅ | Comment content |
| `isApproved` | Boolean | ✅ (default: false) | Approval status |
| `rezension` | Relation → Rezension | ✅ | Associated review (manyToOne) |
| `user` | Relation → User | ❌ | Linked user (manyToOne) |

**Draft & Publish:** disabled — comments exist immediately but are only visible when `isApproved: true`.

**Moderation flow:**
```
User submits comment → isApproved: false (invisible)
        ↓
Admin checks it in the Strapi panel
        ↓
Admin sets isApproved: true → lifecycle hook fires → email to user
        ↓
Comment appears publicly
```

**Lifecycle hook** (`content-types/kommentar/lifecycles.ts`):

The `afterUpdate` hook automatically sends a notification email to the comment author as soon as `isApproved` is set to `true`. This requires an email provider configured in the Strapi admin panel.

```ts
// Simplified
export default {
  async afterUpdate(event) {
    if (event.params.data?.isApproved !== true) return;
    const kommentar = await strapi.entityService.findOne(..., { populate: ['user', 'rezension'] });
    await strapi.plugins['email'].services.email.send({
      to: kommentar.user.email,
      subject: 'Dein Kommentar wurde freigeschaltet – roterdorn.de',
      // ...
    });
  },
};
```

Email errors are logged but **not** rethrown — the update itself never fails because of a failed email.

---

### Content type: Autor (author)

Profiles of the reviewers.

**File:** `src/api/autor/content-types/autor/schema.json`

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | String | ✅ | Full name |
| `bio` | RichText | ❌ | Biography |
| `avatar` | Media (single) | ❌ | Profile picture |
| `rezensionen` | Relation → Rezension[] | — | Inverse relation (oneToMany) |

---

### Content type: Genre

Taxonomy for categorizing reviews.

**File:** `src/api/genre/content-types/genre/schema.json`

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | String | ✅ (unique) | Genre name (e.g. "Science Fiction") |
| `slug` | UID (→ name) | ✅ | URL-friendly identifier |
| `rezensionen` | Relation → Rezension[] | — | Inverse relation (manyToMany) |

---

## Dynamic Zone Components

The five detail components are located in `src/components/details/` and are used in the Dynamic Zone `Rezension.details`. A review can have at most one detail component.

### `details.book-details`

```json
{
  "isbn":          { "type": "string" },
  "pages":         { "type": "integer" },
  "publisher":     { "type": "string" },
  "publishedDate": { "type": "date" }
}
```

### `details.movie-details`

```json
{
  "fsk":         { "type": "enumeration", "enum": ["0","6","12","16","18"] },
  "duration":    { "type": "integer" },
  "director":    { "type": "string" },
  "releaseYear": { "type": "integer" }
}
```

### `details.game-details`

```json
{
  "platform":    { "type": "string" },
  "developer":   { "type": "string" },
  "publisher":   { "type": "string" },
  "releaseYear": { "type": "integer" }
}
```

### `details.music-details`

```json
{
  "artist":      { "type": "string" },
  "label":       { "type": "string" },
  "tracks":      { "type": "integer" },
  "releaseYear": { "type": "integer" }
}
```

### `details.event-details`

```json
{
  "location":   { "type": "string" },
  "eventDate":  { "type": "date" },
  "organizer":  { "type": "string" }
}
```

---

## Configuration

### `config/database.ts`

PostgreSQL connection configured via environment variables:

```ts
export default ({ env }) => ({
  connection: {
    client: 'postgres',
    connection: {
      host:     env('DATABASE_HOST', 'localhost'),
      port:     env.int('DATABASE_PORT', 5432),
      database: env('DATABASE_NAME', 'roterdorn'),
      user:     env('DATABASE_USERNAME', 'postgres'),
      password: env('DATABASE_PASSWORD', ''),
      ssl:      env.bool('DATABASE_SSL', false),
    },
    pool: { min: 2, max: 10 },
  },
});
```

### `config/server.ts`

```ts
export default ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
});
```

### `config/middlewares.ts`

The middleware stack uses the Strapi defaults without custom configuration:

```ts
const config: Core.Config.Middlewares = [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
```

CORS (allowed origins) is configured in the Strapi admin UI or directly in `config/middlewares.ts`.

### Environment variables (`.env`)

| Variable | Description | Example |
|---|---|---|
| `DATABASE_HOST` | PostgreSQL host | `postgres` (Docker) |
| `DATABASE_PORT` | PostgreSQL port | `5432` |
| `DATABASE_NAME` | Database name | `roterdorn` |
| `DATABASE_USERNAME` | DB user | `postgres` |
| `DATABASE_PASSWORD` | DB password | `secret` |
| `APP_KEYS` | Strapi session keys (comma-separated) | `key1,key2` |
| `API_TOKEN_SALT` | Salt for API token generation | random string |
| `ADMIN_JWT_SECRET` | JWT secret for the admin panel | random string |
| `JWT_SECRET` | JWT secret for Users-Permissions | random string |
| `DEFAULT_FROM` | Sender address for notifications | `noreply@roterdorn.de` |
| `DEFAULT_REPLYTO` | Reply-to address for notifications | `noreply@roterdorn.de` |

---

## REST API — Endpoints

Strapi automatically generates CRUD endpoints for every content type:

### Rezension

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/rezensionen` | List all published reviews |
| `GET` | `/api/rezensionen/:documentId` | Single review by documentId |
| `POST` | `/api/rezensionen` | Create a review (auth) |
| `PUT` | `/api/rezensionen/:documentId` | Update a review (auth) |
| `DELETE` | `/api/rezensionen/:documentId` | Delete a review (auth) |

### Query parameters (Strapi v5 filter syntax)

```
# Filter by type
GET /api/rezensionen?filters[type][$eq]=Film

# Filter by genre (relation)
GET /api/rezensionen?filters[genres][slug][$eq]=science-fiction

# Full-text search (case-insensitive)
GET /api/rezensionen?filters[title][$containsi]=matrix

# Populate (load relations)
GET /api/rezensionen?populate[cover]=true&populate[autor][populate][avatar]=true

# Draft mode (for admin access)
GET /api/rezensionen?status=draft

# Sorting
GET /api/rezensionen?sort[0]=rating:desc&sort[1]=publishedAt:desc

# Pagination
GET /api/rezensionen?pagination[page]=1&pagination[pageSize]=12
```

### Authentication

Public reads work without a token (configurable via Strapi permissions). Write operations require a **bearer token**:

```
Authorization: Bearer <STRAPI_API_TOKEN>
```

The frontend uses two separate tokens:
- **Read token** (`STRAPI_API_TOKEN`): read-only, for public data
- **Write token** (`STRAPI_WRITE_TOKEN`): for admin operations (create, update, delete)

Tokens are generated in Strapi under **Settings → API Tokens**.

---

## Users & Permissions Plugin

Strapi's built-in authentication is used for user registration and login.

| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/local/register` | POST | Register a new user |
| `/api/auth/local` | POST | Log in → returns a JWT |
| `/api/users/me` | GET | Fetch the current user (bearer auth) |
| `/api/users/me?populate=role` | GET | User with role information (for the admin check) |

**User fields** (default):
- `id`, `username`, `email`, `confirmed`, `blocked`, `createdAt`, `role`

**Relation to comments:** `user.id` is stored when a comment is created. All past comments can therefore be assigned to the original user, even if the username changes later.

---

## Docker Configuration

**`Dockerfile.dev`** — development image:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 1337
CMD ["npm", "run", "develop"]
```

**Docker Compose integration** (from `docker-compose.yml` in the project root):

```yaml
strapi:
  build:
    context: ./backend
    dockerfile: Dockerfile.dev
  environment:
    DATABASE_HOST: postgres
    DATABASE_PORT: 5432
    # ... more variables
  volumes:
    - ./backend:/app          # Hot reload in development
    - strapi_uploads:/app/public/uploads   # Persistent uploads
  depends_on:
    postgres:
      condition: service_healthy
```

The **persistent volume** `strapi_uploads` keeps uploaded media across container restarts.

---

## Security Configuration

### API permissions (RBAC)

Strapi's role-based access control distinguishes:

| Role | Permissions |
|---|---|
| **Public** | GET on `rezension`, `genre`, `autor` (published only) |
| **Authenticated** | + POST on `kommentar`, GET `/users/me` |
| **Admin** | Full access to all endpoints + admin panel |

Permissions are managed in the admin panel under **Settings → Users & Permissions → Roles**.

### Content security

- **Rich text:** Strapi's WYSIWYG editor (Lexical) produces HTML. The frontend sanitizes it server-side with `lib/sanitize.ts` before rendering it with `dangerouslySetInnerHTML`.
- **File uploads:** Strapi restricts the allowed MIME types (default: images). Configurable via `config/plugins.ts`.
- **Two API tokens:** read token for public queries, write token for admin mutations — principle of least privilege.

---

## Admin Panel

The Strapi admin panel is available at:

```
http://localhost:1337/admin    (development)
```

**Main functions:**
- Content Manager: create, edit and publish reviews
- Comment moderation: set `isApproved` to `true` → triggers the email notification
- Media library: upload and manage images
- User and role management
- API token generation (read token + write token)
- Webhook configuration (for frontend revalidation)
- Email provider configuration (for comment notifications)

**Webhook for cache revalidation:**

In the admin panel under **Settings → Webhooks**, set up a webhook to `POST http://frontend:3000/api/revalidate` with the configured `REVALIDATION_SECRET`. It fires on every publish/unpublish of a review.
