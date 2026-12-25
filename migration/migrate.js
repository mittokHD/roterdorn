import mysql from 'mysql2/promise';
import TurndownService from 'turndown';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// --- Path configuration ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from the root directory
process.loadEnvFile(path.join(__dirname, '../.env'));

// Safe import of migration.config.json
const configPath = path.join(__dirname, '../migration.config.json');
const migrationConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const GENERATE_IMAGES = migrationConfig.generateImages === true;

// --- Environment variables ---
const {
  MYSQL_HOST: DB_HOST = 'localhost',
  MYSQL_USER: DB_USER = 'root',
  MYSQL_PASSWORD: DB_PASSWORD = 'root',
  MYSQL_DATABASE: DB_NAME = 'wp_legacy',
  MYSQL_PORT: DB_PORT = 3308,
  STRAPI_MIGRATION_URL,
  NEXT_PUBLIC_STRAPI_URL,
  STRAPI_WRITE_TOKEN: STRAPI_TOKEN = '',
  PEXELS_API_KEY = '',
} = process.env;

const STRAPI_URL =
  STRAPI_MIGRATION_URL || `${NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337'}/api`;

const turndownService = new TurndownService();

async function main() {
  let connection;
  try {
    console.log('🔄 Connecting to the WordPress database...');
    connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      port: parseInt(DB_PORT, 10),
      waitForConnections: true,
    });

    console.log('✅ Connected. Reading posts...');

    const [posts] = await connection.execute(`
      SELECT ID, post_title, post_content, post_date, post_type
      FROM wp_posts 
      WHERE post_status = 'publish' 
        AND post_type IN ('post', 'buch', 'film', 'musik', 'spiel', 'event')
    `);

    console.log(`📌 ${posts.length} posts found. Starting migration...\n`);

    for (const post of posts) {
      try {
        console.log(`🚀 Processing: "${post.post_title}" (${post.post_type})`);

        // Load metadata
        const [metaData] = await connection.execute(
          `SELECT meta_key, meta_value FROM wp_postmeta WHERE post_id = ?`,
          [post.ID],
        );

        const meta = Object.fromEntries(metaData.map((m) => [m.meta_key, m.meta_value]));

        const [categoryRows] = await connection.execute(`
          SELECT t.term_id
          FROM wp_term_relationships tr
          JOIN wp_term_taxonomy tt ON tt.term_taxonomy_id = tr.term_taxonomy_id
          JOIN wp_terms t ON t.term_id = tt.term_id
          WHERE tr.object_id = ?
            AND tt.taxonomy = 'category'
        `, [post.ID]);
        const categoryIds = categoryRows.map((row) => Number(row.term_id));

        // HTML -> Markdown
        const contentMarkdown = turndownService.turndown(post.post_content || '');

        // Type mapping
        let strapiType = mapPostType(post.post_type, meta, categoryIds);

        const generatedSlug = generateSlug(post.post_title);

        // Check whether the entry already exists (by slug)
        const checkRes = await fetch(`${STRAPI_URL}/rezensionen?filters[slug][$eq]=${generatedSlug}&publicationState=preview`, {
          headers: { Authorization: `Bearer ${STRAPI_TOKEN}` }
        });
        const checkData = await checkRes.json();
        
        if (checkData?.data?.length > 0) {
          console.log(`⏭️ Skipping: "${post.post_title}" (already exists)`);
          continue;
        }

        // Image handling
        const coverId = GENERATE_IMAGES
          ? await uploadRandomImage(post.post_title, strapiType)
          : null;

        // Rating logic
        const parsedRating = meta.rating ? parseFloat(meta.rating) : null;

        const payload = {
          data: {
            title: post.post_title,
            slug: generatedSlug,
            content: contentMarkdown,
            rating: Number.isFinite(parsedRating) ? parsedRating : null,
            type: strapiType,
            publishedAt: new Date(post.post_date).toISOString(),
            details: buildDetailsZone(strapiType, meta),
            cover: coverId || undefined,
          },
        };

        let strapiRes = await fetch(`${STRAPI_URL}/rezensionen`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${STRAPI_TOKEN}`,
          },
          body: JSON.stringify(payload),
        });

        if (!strapiRes.ok) {
          let errInfo = await strapiRes.json();
          const isSlugError = errInfo?.error?.details?.errors?.some(e => 
            e.path?.includes('slug') && e.message.includes('unique')
          );

          if (isSlugError) {
            console.log(`⚠️ Slug collision (probably trash or duplicate). Appending ID: "${generatedSlug}-${post.ID}"`);
            payload.data.slug = `${generatedSlug}-${post.ID}`;
            
            strapiRes = await fetch(`${STRAPI_URL}/rezensionen`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${STRAPI_TOKEN}`,
              },
              body: JSON.stringify(payload),
            });
            
            if (!strapiRes.ok) {
              errInfo = await strapiRes.json();
            }
          }

          if (!strapiRes.ok) {
            console.error(`❌ Strapi error [${post.ID}]:`, JSON.stringify(errInfo.error || errInfo));
          } else {
            console.log(`✅ Success (suffix added): ${post.post_title}`);
          }
        } else {
          console.log(`✅ Success: ${post.post_title}`);
        }
      } catch (err) {
        console.error(`❌ Error in loop at ID ${post.ID}:`, err.message);
      }
    }
  } catch (err) {
    console.error('❌ Critical connection error:', err);
  } finally {
    if (connection) await connection.end();
    console.log('\n🎉 Migration finished.');
    process.exit(0);
  }
}

// --- Helper functions ---

function generateSlug(text) {
  return text.toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // strip diacritics (umlauts etc.)
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

function mapPostType(wpType, meta, categoryIds = []) {
  const eventCategoryIds = new Set([5, 1387, 2426, 3373]);
  if (categoryIds.some((categoryId) => eventCategoryIds.has(categoryId))) {
    return 'Event';
  }

  const types = { buch: 'Buch', film: 'Film', musik: 'Musik', spiel: 'Spiel', event: 'Event' };
  if (types[wpType]) return types[wpType];

  const categoryMap = { 35: 'Film', 3: 'Musik', 37: 'Spiel', 5: 'Event', 1387: 'Event', 2426: 'Event', 3373: 'Event' };
  return categoryMap[meta._yoast_wpseo_primary_category] || 'Buch';
}

function buildDetailsZone(type, meta) {
  const zone = [];
  const configs = {
    Buch: {
      __component: 'details.book-details',
      isbn: meta.isbn,
      pages: parseInt(meta.seitenzahl),
      publishedDate: parseWpDate(meta.erscheinungsdatum),
    },
    Film: {
      __component: 'details.movie-details',
      fsk: meta.fsk,
      duration: parseInt(meta.filmlaufzeit),
    },
    Musik: {
      __component: 'details.music-details',
      releaseYear: meta.erscheinungsdatum?.substring(0, 4),
    },
    Spiel: { __component: 'details.game-details' },
    Event: {
      __component: 'details.event-details',
      location: meta.ort,
      eventDate: parseWpDate(meta.zeitstart),
    },
  };

  if (configs[type]) zone.push(configs[type]);
  return zone;
}

function parseWpDate(dateStr) {
  if (!dateStr || dateStr.length < 8) return null;
  return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
}

async function uploadRandomImage(title, type) {
  try {
    if (!PEXELS_API_KEY) return null;

    const keywords = {
      Buch: 'book',
      Film: 'cinema',
      Musik: 'concert',
      Spiel: 'gaming',
      Event: 'festival',
    };
    const query = `${title} ${keywords[type] || ''}`;

    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1`,
      {
        headers: { Authorization: PEXELS_API_KEY },
      },
    );

    const data = await res.json();
    const imageUrl = data.photos?.[0]?.src?.large2x;
    if (!imageUrl) return null;

    const imgRes = await fetch(imageUrl);
    const buffer = await imgRes.arrayBuffer();

    const formData = new FormData();
    const fileName = `${generateSlug(title)}.jpg`;
    formData.append('files', new Blob([buffer]), fileName);

    const uploadRes = await fetch(`${STRAPI_URL.replace('/api', '')}/api/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${STRAPI_TOKEN}` },
      body: formData,
    });

    const uploadData = await uploadRes.json();
    return uploadData[0]?.id || null;
  } catch (error) {
    console.error(` ⚠️ Image upload failed: ${error.message}`);
    return null;
  }
}

main();
