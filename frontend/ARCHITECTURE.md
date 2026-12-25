# Frontend — Architecture & Documentation

**Framework:** Next.js 16 (App Router)  
**Language:** TypeScript 5 (strict mode)  
**Styling:** Tailwind CSS 4 + CSS Custom Properties  
**Runtime:** React 19  

---

## Folder Structure

```
frontend/
├── app/                        # Next.js App Router
│   ├── (main)/                 # Route group with shared layout
│   │   ├── layout.tsx          # Header + footer wrapper
│   │   ├── page.tsx            # Home page (/)
│   │   ├── loading.tsx         # Global loading state
│   │   ├── [type]/             # Dynamic category route (/buch, /film, …)
│   │   │   ├── page.tsx        # Category overview
│   │   │   ├── loading.tsx
│   │   │   └── [slug]/page.tsx # Review detail page
│   │   │
│   │   ├── admin/              # Admin area (requires isAdmin)
│   │   │   ├── page.tsx        # Admin dashboard
│   │   │   ├── beitraege/
│   │   │   │   ├── page.tsx    # Post list
│   │   │   │   ├── neu/page.tsx
│   │   │   │   └── [documentId]/bearbeiten/page.tsx
│   │   │   └── crosspost/page.tsx  # Social media crosspost tool
│   │   │
│   │   ├── artikel/            # Editorial articles (legacy data)
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── neuigkeiten/        # News (legacy data)
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── interview/          # Interviews (legacy data)
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   │
│   │   ├── # Taxonomy pages (all rendered via LegacyTaxonomyPage)
│   │   ├── buchautor/[term]/    buchgenre/[term]/   buchkategorie/[term]/
│   │   ├── buchsprecher/[term]/ buchverlag/[term]/  darsteller/[term]/
│   │   ├── filmgenre/[term]/    filmkategorie/[term]/ filmstudio/[term]/
│   │   ├── herausgeber/[term]/  label/[term]/        musiker/[term]/
│   │   ├── musikgenre/[term]/   publisher/[term]/    regie/[term]/
│   │   ├── releasekategorie/[term]/ serie/[term]/   spielautor/[term]/
│   │   ├── spielentwickler/[term]/ spielgenre/[term]/ spielkategorie/[term]/
│   │   └── zeichner/[term]/
│   │
│   │   ├── suche/page.tsx          # Full-text search
│   │   ├── login/page.tsx          # Login
│   │   ├── registrieren/page.tsx
│   │   ├── profil/page.tsx         # User profile + comment history
│   │   ├── datenschutz/page.tsx
│   │   ├── impressum/page.tsx
│   │   └── ueber-uns/page.tsx
│   │
│   ├── api/                        # Next.js API routes (proxy to Strapi)
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── register/route.ts
│   │   │   ├── me/route.ts
│   │   │   └── logout/route.ts
│   │   ├── admin/
│   │   │   ├── rezensionen/route.ts          # POST: new review
│   │   │   └── rezensionen/[documentId]/route.ts  # PUT/DELETE
│   │   │   └── crosspost/route.ts
│   │   ├── comments/route.ts
│   │   ├── profile/comments/route.ts
│   │   ├── search/route.ts
│   │   └── revalidate/route.ts
│   │
│   ├── layout.tsx              # Root layout (HTML, AuthProvider, ThemeProvider)
│   ├── error.tsx               # Error boundary (client component)
│   ├── not-found.tsx           # 404 page
│   ├── robots.ts               # SEO robots.txt
│   ├── sitemap.ts              # Dynamic sitemap.xml
│   └── globals.css             # Design system CSS variables + animations
│
├── components/                 # Reusable UI components
│   ├── layout/                 # Structural components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── HeaderAuth.tsx
│   │   ├── NavLink.tsx
│   │   ├── MobileMenu.tsx
│   │   └── StaticContentPage.tsx  # Wrapper for static content pages
│   ├── home/                   # Home page sections
│   │   ├── HeroSection.tsx
│   │   ├── CategoriesSection.tsx
│   │   ├── LatestReviewsSection.tsx
│   │   └── LatestCommentsSection.tsx
│   ├── reviews/                # Review display components
│   │   ├── ReviewCard.tsx
│   │   ├── FilterBar.tsx
│   │   ├── DetailSection.tsx
│   │   ├── SimilarReviews.tsx
│   │   └── AffiliateLinksBox.tsx
│   ├── comments/               # Comment system
│   │   ├── CommentSection.tsx
│   │   ├── CommentForm.tsx
│   │   └── CommentGate.tsx
│   ├── admin/                  # Admin area components
│   │   ├── AdminReviewList.tsx
│   │   ├── ReviewEditorForm.tsx
│   │   ├── CrosspostPanel.tsx
│   │   └── AdminAccessState.tsx
│   ├── editorial/              # Legacy editorial content
│   │   ├── LegacyEditorialArchive.tsx
│   │   └── LegacyEditorialDetail.tsx
│   ├── music/
│   │   └── MusicTaxonomyDirectory.tsx  # Music taxonomy lists (label, musician, genre)
│   ├── taxonomy/
│   │   └── LegacyTaxonomyPage.tsx      # Generic taxonomy page renderer
│   └── ui/                     # UI primitives
│       ├── Icons.tsx
│       ├── RatingBadge.tsx
│       ├── TypeBadge.tsx
│       ├── EmptyState.tsx
│       ├── ReadingProgress.tsx
│       └── ThemeToggle.tsx
│
├── contexts/                   # React context providers
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
│
├── hooks/                      # Custom React hooks
│   ├── useCommentSubmit.ts     # Encapsulates comment submission logic
│   └── useFormSubmit.ts        # Generic form submission hook
│
├── lib/                        # Utilities & data access
│   ├── types.ts                # TypeScript type definitions
│   ├── config.ts               # Environment variables (single source of truth)
│   ├── constants.ts            # TYPE_META, NAV_ITEMS, category configuration
│   ├── strapi.ts               # Strapi API client (server-side)
│   ├── admin-auth.ts           # Admin authentication helpers
│   ├── admin-reviews.ts        # Admin review CRUD (server actions / API)
│   ├── admin-review-fields.ts  # Field configuration per review type
│   ├── schemas.ts              # Input validation for API routes
│   ├── sanitize.ts             # Server-side HTML sanitizer
│   ├── review-html.ts          # HTML post-processing (YouTube embeds, WP captions)
│   ├── rateLimit.ts            # In-memory rate limiter for API routes
│   ├── utils.ts                # Pure utility functions
│   ├── static-page-content.ts  # Content of static pages (imprint etc.)
│   ├── legacy-editorial.generated.ts    # Static legacy editorial data
│   ├── legacy-review-aliases.generated.ts
│   ├── legacy-review-details.generated.ts
│   └── music-taxonomies.generated.ts
│
├── __tests__/                  # Vitest unit tests
│   ├── schemas.test.ts
│   ├── utils.test.ts
│   └── useFormSubmit.test.ts
│
└── e2e/                        # Playwright end-to-end tests
    ├── auth.spec.ts
    └── comments.spec.ts
```

---

## Layer Model

```
┌─────────────────────────────────────────────────────────────────┐
│                    app/ (Routing Layer)                         │
│  Server Components · generateMetadata · ISR · Admin Pages      │
├─────────────────────────────────────────────────────────────────┤
│                  components/ (UI Layer)                         │
│  Presentational · Props-driven · No fetching                   │
├─────────────────────────────────────────────────────────────────┤
│            contexts/ + hooks/ (State Layer)                     │
│  AuthContext · ThemeContext · useFormSubmit · useCommentSubmit  │
├─────────────────────────────────────────────────────────────────┤
│                  lib/ (Data Access Layer)                       │
│  strapi.ts · admin-reviews.ts · admin-auth.ts                  │
│  schemas.ts · sanitize.ts · review-html.ts · rateLimit.ts      │
└─────────────────────────────────────────────────────────────────┘
```

**Rule:** data is fetched only in `lib/strapi.ts` (server-side) or `app/api/` (API routes). Components never call `fetch()` directly.

---

## lib/ — Utility & Data Layer

### `lib/types.ts`

Central TypeScript type definitions for all Strapi API responses.

Strapi v5 returns entities **flat** (no `attributes` wrapper anymore):

```ts
// Strapi v5 response wrappers
interface StrapiResponse<T>       { data: T[]; meta: { pagination: StrapiPagination } }
interface StrapiSingleResponse<T> { data: T; meta: Record<string, never> }

// Main content types
interface Rezension {
  id:             number;
  documentId:     string;          // Strapi v5 ID, stable across versions
  title:          string;
  slug:           string;
  content:        string;          // HTML (rich text from Strapi)
  rating:         number | null;   // 0–10
  type:           RezensionType;   // 'Buch' | 'Film' | 'Musik' | 'Spiel' | 'Event'
  cover:          StrapiMedia | null;
  autor:          Autor | null;
  genres:         Genre[];
  kommentare:     Kommentar[];
  details:        DetailComponent[];      // Dynamic Zone
  extraDetails?:  AdminExtraDetailRow[] | null;  // JSON: extensible metadata
  affiliateLinks?: AdminAffiliateLink[] | null;  // JSON: affiliate links
  publishedAt:    string | null;
}

// Admin-specific types
interface AdminExtraDetailRow {
  label: string;
  values: Array<{ label: string; href?: string; slug?: string }>;
}

interface AdminAffiliateLink {
  label: string;
  url: string;
  provider?: string;  // e.g. "Amazon"
}

// Discriminated union for the Dynamic Zone
type DetailComponent =
  | BookDetails   // __component: 'details.book-details'
  | MovieDetails  // __component: 'details.movie-details'
  | GameDetails   // __component: 'details.game-details'
  | MusicDetails  // __component: 'details.music-details'
  | EventDetails; // __component: 'details.event-details'
```

**Derived helper mappings** (re-exported from `constants.ts`):

```ts
export const TYPE_SLUG_MAP:    Record<string, RezensionType>   // slug → type
export const TYPE_REVERSE_MAP: Record<RezensionType, string>   // type → slug
export const TYPE_LABELS:      Record<RezensionType, string>   // type → labelPlural
```

### `lib/config.ts`

Single source of truth for environment variables. No direct `process.env` in components or pages.

```ts
export const STRAPI_INTERNAL_URL = process.env.STRAPI_INTERNAL_URL || process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';
export const STRAPI_PUBLIC_URL   = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';
export const STRAPI_API_TOKEN    = process.env.STRAPI_API_TOKEN;         // Read-only token
export const STRAPI_WRITE_TOKEN  = process.env.STRAPI_WRITE_TOKEN;       // Write token (admin)
export const REVALIDATION_SECRET = process.env.REVALIDATION_SECRET;
export const SITE_URL            = process.env.NEXT_PUBLIC_SITE_URL || 'https://roterdorn.de';
```

| Variable | Usage | Scope |
|---|---|---|
| `NEXT_PUBLIC_STRAPI_URL` | Public URL for media files | Browser + server |
| `STRAPI_INTERNAL_URL` | Docker-internal API calls | Server only |
| `STRAPI_API_TOKEN` | Read-only Strapi REST API bearer token | Server only |
| `STRAPI_WRITE_TOKEN` | Strapi write token for admin operations | Server only |
| `REVALIDATION_SECRET` | Webhook secret for cache invalidation | Server only |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for SEO | Browser + server |
| `ADMIN_CROSSPOST_EMAILS` | Comma-separated emails with admin access | Server only |

### `lib/constants.ts`

Defines `TYPE_META` as the central configuration object for all review types, plus the whole navigation.

```ts
export interface TypeMeta {
  type:        RezensionType;
  slug:        string;        // URL segment (e.g. "buch")
  label:       string;        // Singular (e.g. "Buch")
  labelPlural: string;        // Plural   (e.g. "Bücher")
  icon:        string;        // Emoji
  description: string;        // Short description for category cards
  className:   string;        // Tailwind classes for color coding
}

export const TYPE_META: Record<RezensionType, TypeMeta> = {
  Buch:  { slug: 'buch',  label: 'Buch',  labelPlural: 'Bücher',  icon: '📚', ... },
  Film:  { slug: 'film',  label: 'Film',  labelPlural: 'Filme',   icon: '🎬', ... },
  Musik: { slug: 'musik', label: 'Musik', labelPlural: 'Musik',   icon: '🎵', ... },
  Spiel: { slug: 'spiel', label: 'Spiel', labelPlural: 'Spiele',  icon: '🎮', ... },
  Event: { slug: 'event', label: 'Event', labelPlural: 'Events',  icon: '🎪', ... },
};

export const ALL_TYPES:          RezensionType[]                        // ['Buch', 'Film', ...]
export const TYPE_SUBCATEGORIES: Partial<Record<RezensionType, string[]>> // Subcategories per type
export const CATEGORY_NAV_ITEMS: NavItem[]                              // Main navigation items
export const EDITORIAL_NAV_ITEMS: NavItem[]                             // News, articles, interviews
export const NAV_ITEMS:          NavItem[]                              // All nav items combined
```

**Adding a new category:** only extend `TYPE_META` and `ALL_TYPES` — navigation, badges and filters update automatically.

### `lib/strapi.ts`

Strapi API client with a query builder pattern and Next.js ISR integration.

```ts
// Auth header helpers (exported so API routes can import them)
export function getStrapiReadHeaders():  HeadersInit  // uses STRAPI_API_TOKEN
export function getStrapiWriteHeaders(): HeadersInit  // uses STRAPI_WRITE_TOKEN

// Standard populate object
const REZENSION_POPULATE = {
  cover: true,
  autor: { avatar: true },
  genres: true,
  kommentare: true,
  details: true,
};

// Data fetching functions
export async function getRezensionen(params?)                              : Promise<StrapiResponse<Rezension>>
export async function getRezensionenByType(type, params?)                  : Promise<StrapiResponse<Rezension>>
export async function getRezensionBySlug(slug)                             : Promise<StrapiSingleResponse<Rezension[]>>
export async function getSimilarRezensionen(type, currentSlug, limit?)     : Promise<StrapiResponse<Rezension>>
export async function getGenres()                                           : Promise<Genre[]>
export async function searchRezensionen(query, params?)                    : Promise<StrapiResponse<Rezension>>
export async function getLatestApprovedComments(limit?)                    : Promise<LatestKommentar[]>
export function      getStrapiMediaUrl(url?)                               : string
```

**Cache tags** enable on-demand revalidation:

```ts
// Every fetch gets cache tags
next: { tags: ['rezensionen'], revalidate: 3600 }

// The webhook at /api/revalidate invalidates selectively
revalidateTag('rezensionen');
```

### `lib/admin-auth.ts`

Authentication for the admin area. Reads the `auth_token` cookie and calls `/api/users/me?populate=role` on Strapi.

```ts
interface AdminAuthUser {
  id: number; username: string; email: string;
  role?: StrapiRole | null;
  isAdmin: boolean;   // true if email is in ADMIN_CROSSPOST_EMAILS or role is "admin"
}

export async function getCurrentUserForAdmin(): Promise<AdminAuthUser | null>
export function isAdminUser(user): boolean
```

### `lib/admin-reviews.ts`

Server-side admin CRUD logic for reviews. Called by API routes.

```ts
export async function getAdminRezensionen(): Promise<AdminReviewSummary[]>
export async function getAdminRezension(documentId): Promise<Rezension | null>
export async function saveAdminRezension(formData, documentId?): Promise<AdminReviewSaveResult>
export function slugify(value: string): string
export function createExcerpt(html?: string): string
```

`saveAdminRezension` performs these steps:
1. Validate and slugify the input
2. Find genres by name or create them (`getOrCreateGenreIds`)
3. Find the author by name or create it (`getOrCreateAutorId`)
4. Upload cover and crosspost image (`uploadCoverIfPresent`)
5. Build the details payload and `extraDetails` JSON
6. Parse affiliate links
7. Send the review to Strapi via PUT/POST
8. Invalidate the ISR cache (`revalidateTag` + `revalidatePath`)
9. Return the crosspost data

### `lib/admin-review-fields.ts`

Defines `DETAIL_FIELDS` — the type-specific form fields of the review editor. Fields with `mapsToComponent: true` are additionally written to the Strapi Dynamic Zone.

```ts
export const DETAIL_FIELDS: Record<RezensionType, AdminDetailField[]> = {
  Buch:  [kategorie, buchautor, herausgeber, zeichner, sprecher, publisher, genre, isbn, pages, publishedDate, ...],
  Film:  [kategorie, darsteller, director, drehbuch, studio, genre, serie, fsk, duration, releaseYear, ...],
  Musik: [artist, label, genre, tracklist, laufzeit, tracks, releaseYear, erscheinungsdatum, ...],
  Spiel: [kategorie, autor, publisher, developer, genre, serie, platform, releaseYear, material, ...],
  Event: [kategorie, organizer, location, adresse, eventDate, website, reihe, genre],
};
```

### `lib/schemas.ts`

Central input validation for API routes. Returns typed `ParseResult<T>` objects.

```ts
export function parseComment(body):   ParseResult<CommentInput>   // text, rezensionId, website (honeypot)
export function parseLogin(body):     ParseResult<LoginInput>     // identifier, password
export function parseRegister(body):  ParseResult<RegisterInput>  // username, email, password
```

### `lib/sanitize.ts`

Server-side, regex-based HTML sanitizer. Removes `<script>`, `<style>`, inline event handlers, `javascript:` protocols and dangerous elements from CMS content.

### `lib/review-html.ts`

Post-processing layer for review HTML:
- Converts YouTube URLs into privacy-friendly `youtube-nocookie.com` embeds
- Normalizes WordPress `[caption]` shortcodes into semantic `<figure>`/`<figcaption>` HTML

### `lib/rateLimit.ts`

In-memory rate limiter for API routes (e.g. comments). Default: 5 requests per minute per IP. Replace with Redis for multi-instance deployments.

### `lib/utils.ts`

Pure utility functions without side effects.

```ts
export function formatDate(dateString: string): string         // "15. März 2024"
export function readingTime(content: string): number           // Minutes (200 words/min)
export function buildStrapiImageUrl(path: string): string      // Full media URL
export function getRatingLabel(rating: number): string         // "Sehr gut" etc.
export function truncate(text: string, maxLength: number): string
```

---

## app/ — Routing Layer

### Page components (Server Components)

All page components in `app/(main)/` are **async Server Components**. They fetch data and pass it to client components as props.

```tsx
// app/(main)/[type]/page.tsx
export async function generateStaticParams() {
  return ALL_TYPES.map(type => ({ type: TYPE_META[type].slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const meta = TYPE_META[...];
  return { title: meta?.labelPlural };
}

export default async function Page({ params, searchParams }: Props) {
  const [rezensionen, genres] = await Promise.all([
    getRezensionenByType(type, searchParams),
    getGenres(),
  ]);
  return <FilterBar genres={genres} />, <ReviewGrid rezensionen={rezensionen.data} />;
}
```

### API Routes (Next.js route handlers)

API routes are the **proxy layer** between browser and Strapi. They:
- Validate input (`lib/schemas.ts`)
- Set auth headers (bearer token)
- Manage session cookies (httpOnly)
- Hide the internal Strapi URL from the browser
- Apply rate limiting (comments)

```
GET  /api/auth/me                           → Strapi /users/me (via cookie token)
POST /api/auth/login                        → Strapi /auth/local → sets session cookie
POST /api/auth/register                     → Strapi /auth/local/register
POST /api/auth/logout                       → deletes session cookie
POST /api/comments                          → Strapi /kommentare (requires auth + rate limit)
GET  /api/profile/comments                  → Strapi /kommentare?filters[user]=...
GET  /api/search                            → Strapi /rezensionen?filters[title][$containsi]=...
POST /api/revalidate                        → revalidateTag('rezensionen') (webhook)
GET  /api/admin/rezensionen                 → Admin list (requires isAdmin)
POST /api/admin/rezensionen                 → New review (requires isAdmin)
PUT  /api/admin/rezensionen/[documentId]    → Update review (requires isAdmin)
DELETE /api/admin/rezensionen/[documentId]  → Delete review (requires isAdmin)
POST /api/admin/crosspost                   → Prepare crosspost data (requires isAdmin)
```

### Admin area

The admin area under `app/(main)/admin/` lets logged-in administrators:
- Create and edit reviews (`ReviewEditorForm`)
- List all posts and see their status (draft/published)
- Prepare social media crossposts (`CrosspostPanel`)

Access is checked server-side via `lib/admin-auth.ts` (`getCurrentUserForAdmin`). The `isAdmin` flag is determined by the email address (environment variable `ADMIN_CROSSPOST_EMAILS`) or the Strapi role.

### Legacy editorial content

News, articles and interviews come from a statically generated dataset (`lib/legacy-editorial.generated.ts`). The components `LegacyEditorialArchive` and `LegacyEditorialDetail` render this data without a Strapi API call.

### Taxonomy pages

The taxonomy pages (e.g. `/buchautor/[term]`, `/filmgenre/[term]`) are rendered via `LegacyTaxonomyPage` and list reviews from the legacy data (`lib/music-taxonomies.generated.ts`, etc.) filtered by the respective term.

---

## components/ — UI Layer

### Layout components

**`Header.tsx`** — orchestrator component  
Coordinates navigation, auth status and the mobile menu. Holds the `mobileMenuOpen` state.

```
Header
├── NavLink[]          (desktop navigation)
├── HeaderAuth         (desktop: login button or user menu)
└── MobileMenu         (drawer, receives onClose callback)
    └── NavLink[]      (mobile variant via `mobile` prop)
```

**`StaticContentPage.tsx`** — wrapper for static content pages (imprint, privacy policy, about us).

### Review components

**`ReviewCard.tsx`** — reused on 4 pages (home, category, search, profile):

```tsx
interface ReviewCardProps {
  rezension: Rezension;
  showType?: boolean;  // shows TypeBadge (default: false on category pages)
}
```

**`FilterBar.tsx`** — controls sorting and genre filtering:
- Navigates with `router.push()` + URL params (no local state mutation)
- The filter logic lives in the Server Component (URL params → `getRezensionenByType`)

**`DetailSection.tsx`** — renders type-specific metadata from the Dynamic Zone:

```tsx
const DETAIL_RENDERERS = {
  'details.book-details':  BookDetailCard,
  'details.movie-details': MovieDetailCard,
  // ...
};
```

**`AffiliateLinksBox.tsx`** — displays affiliate links from `rezension.affiliateLinks`.

### Admin components

**`ReviewEditorForm.tsx`** — full form for creating and editing reviews:
- Type-dependent fields from `DETAIL_FIELDS` (via `useMemo`)
- Automatic slug generation from the title
- Cover and crosspost image upload
- Save as draft or publish directly

**`AdminReviewList.tsx`** — table of all posts with status.

**`CrosspostPanel.tsx`** — prepares Facebook/Instagram posts with title, excerpt and image.

**`AdminAccessState.tsx`** — reusable state screen for unauthorized access.

### Comment components

```
CommentSection          (container: holds the comment list)
├── CommentGate         (auth check: shows login prompt if not logged in)
└── CommentForm         (form: calls useCommentSubmit)
```

**`CommentGate.tsx`** — separates the auth decision from the form logic.

### UI primitives

| Component | Purpose |
|---|---|
| `RatingBadge` | Shows rating 0–10 with color coding |
| `TypeBadge` | Category label (Buch, Film, etc.) with icon |
| `EmptyState` | Placeholder for empty datasets |
| `Icons` | Central SVG icon set |
| `ReadingProgress` | Scroll progress bar (fixed, top) |
| `ThemeToggle` | Light/dark switch |

---

## contexts/ — State Layer

### `AuthContext.tsx`

Manages the global authentication state.

```ts
interface AuthContextValue {
  user:    User | null;
  loading: boolean;
  login:   (credentials: LoginCredentials) => Promise<void>;
  logout:  () => Promise<void>;
  refresh: () => Promise<void>;
}
```

**Initialization:** a `useEffect` calls `/api/auth/me` on mount → prevents hydration mismatches.

**Session persistence:** the token lives in the `httpOnly` cookie (not in JS state); the `user` object is revalidated on every tab focus.

### `ThemeContext.tsx`

Manages the light/dark theme with `localStorage` persistence.

```ts
// Initialized via a script tag in layout.tsx (prevents flash of unstyled content)
// Writes 'dark' | 'light' to <html data-theme="...">
```

---

## hooks/

### `useFormSubmit.ts`

Generic form submission hook — encapsulates `loading`/`success`/`error` state for any async action.

```ts
function useFormSubmit<T>(action: (data: T) => Promise<void>): UseFormSubmitReturn<T> {
  // Internal: the actionRef pattern avoids recreating the callback on every render
  return {
    submit:    (data: T) => Promise<void>,
    reset:     () => void,
    status:    'idle' | 'loading' | 'success' | 'error',
    error:     string | null,
    isIdle:    boolean,
    isLoading: boolean,
    isSuccess: boolean,
    isError:   boolean,
  };
}
```

Used by: login form, registration, comment submission.

### `useCommentSubmit.ts`

Specialized wrapper around `useFormSubmit` for submitting comments to `/api/comments`.

---

## Authentication Flow

```
Browser              Next.js API Route         Strapi
  │                        │                      │
  ├─ POST /api/auth/login ─►│                      │
  │                        ├─ POST /auth/local ───►│
  │                        │◄── JWT token ─────────┤
  │◄─ Set-Cookie: auth_token ┤  (httpOnly, secure) │
  │                        │                      │
  ├─ GET /api/auth/me ─────►│                      │
  │                        ├─ GET /users/me ───────►│
  │                        │  Authorization: Bearer│
  │◄─ { id, username } ────┤◄── User object ───────┤
```

- Cookies: `httpOnly`, `secure` (production), `sameSite: lax`
- Cookie name: `auth_token`
- The token is **never** returned to the browser
- `AuthContext` only knows `{ id, username }`, never the JWT

### Admin authentication flow

```
Admin page (Server Component)
  ├─ getCurrentUserForAdmin()
  │   ├─ reads auth_token cookie
  │   └─ GET /api/users/me?populate=role
  ├─ isAdmin check (email or role)
  └─ Access denied → AdminAccessState / redirect
```

---

## SEO Architecture

| Feature | Implementation |
|---|---|
| Dynamic metadata | `generateMetadata()` in every page |
| Open Graph | `openGraph: { images: [cover] }` in review pages |
| JSON-LD Schema.org | `<script type="application/ld+json">` on detail pages |
| Sitemap | `app/sitemap.ts` — generates all review URLs dynamically |
| Robots.txt | `app/robots.ts` — blocks `/api/`, `/admin`, `/login` |
| Canonical URL | Automatic via the Next.js Metadata API |

---

## Performance Strategies

| Strategy | Implementation |
|---|---|
| Static generation | `generateStaticParams()` for all type and slug routes |
| ISR (Incremental Static Regeneration) | Cache tags + `revalidate: 3600` (1h) |
| On-demand revalidation | Webhook `/api/revalidate` (on Strapi publish) |
| Image optimization | `next/image` with `avif`/`webp`, responsive `sizes` |
| Debounced search | 400ms delay in `suche/page.tsx` |
| Stagger animations | Pure CSS (`animation-delay`), no JS |
| Rate limiting | In-memory (5 req/min/IP) in `/api/comments` |

---

## Design System

The design system is based on **CSS custom properties** in `app/globals.css`:

```css
:root {
  --color-bg:       #0a0a0f;
  --color-surface:  rgba(255 255 255 / 0.05);
  --color-border:   rgba(255 255 255 / 0.08);
  --color-text:     #e2e8f0;
  --color-accent:   #8b5cf6;        /* Violet accent */
  --radius-card:    1rem;
  --blur-glass:     12px;           /* Glassmorphism */
}
```

**Glassmorphism pattern** (reused in cards, header, modal):

```css
.glass {
  background:  var(--color-surface);
  border:      1px solid var(--color-border);
  backdrop-filter: blur(var(--blur-glass));
}
```

---

## Tests

### Unit tests (`__tests__/`, Vitest)

| File | What is tested |
|---|---|
| `schemas.test.ts` | `parseComment`, `parseLogin`, `parseRegister` — all validation paths |
| `utils.test.ts` | `formatDate`, `readingTime`, `getRatingLabel`, `truncate` |
| `useFormSubmit.test.ts` | Status transitions, error handling, reset |

### E2E tests (`e2e/`, Playwright)

| File | What is tested |
|---|---|
| `auth.spec.ts` | Login, logout, registration |
| `comments.spec.ts` | Comment submission, auth gate |
