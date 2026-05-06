// Article Migration Script
// Migrates articles from old ibwheadlight.com to new Firebase database

import admin from 'firebase-admin';
import fetch from 'node-fetch';
import { JSDOM } from 'jsdom';

// Initialize Firebase Admin with project ID from environment
const projectId = process.env.VITE_FIREBASE_PROJECT_ID || 'ibwheadlight-ee5a7';

// Check if already initialized
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: projectId
  });
}

const db = admin.firestore();

// List of articles to migrate from old website
const articlesToMigrate = [
  {
    url: "https://ibwheadlight.com/6998/artsentertainment/coachella-2026-a-desert-runway/",
    category: "Arts & Entertainment",
    author: "Naya Delobel Audras",
    date: "April 29, 2026"
  },
  {
    url: "https://ibwheadlight.com/6988/artsentertainment/sabrina-carpenter-apologizes-for-misunderstanding-at-coachella/",
    category: "Arts & Entertainment",
    author: "Marley Lelinski",
    date: "April 29, 2026"
  },
  {
    url: "https://ibwheadlight.com/6992/artsentertainment/a-review-of-the-pitt-season-two/",
    category: "Arts & Entertainment",
    author: "JJ Reynolds",
    date: "April 29, 2026"
  },
  {
    url: "https://ibwheadlight.com/6983/news/spam-musubi-a-beloved-food-rooted-in-colonialism/",
    category: "News",
    author: "Lauren Devlin",
    date: "April 29, 2026"
  },
  {
    url: "https://ibwheadlight.com/6984/artsentertainment/nirvanna-the-band-the-show-the-movie-review/",
    category: "Arts & Entertainment",
    author: "JJ Reynolds",
    date: "April 29, 2026"
  },
  {
    url: "https://ibwheadlight.com/6980/artsentertainment/how-two-of-the-biggest-cities-sculpted-the-prince-of-avant-garde-rap-a-profile-on-mike/",
    category: "Arts & Entertainment",
    author: "Vince Pascual",
    date: "April 29, 2026"
  },
  {
    url: "https://ibwheadlight.com/6976/news/kona-lows-floods-devastate-hawaiians/",
    category: "News",
    author: "Marley Lelinski",
    date: "April 24, 2026"
  },
  {
    url: "https://ibwheadlight.com/6973/opinion/whats-wrong-with-education/",
    category: "Opinion",
    author: "Jonas Olson",
    date: "April 23, 2026"
  },
  {
    url: "https://ibwheadlight.com/6970/sports/ida-b-wells-first-womens-flag-football-team/",
    category: "Sports",
    author: "Sidney McCrae",
    date: "April 23, 2026"
  },
  {
    url: "https://ibwheadlight.com/6963/artsentertainment/spring-recipes-fresh-seasonal-favorites-from-spring-rolls-to-cherry-buns/",
    category: "Arts & Entertainment",
    author: "Eloise Blaine, Savannah Hays",
    date: "April 21, 2026"
  },
  {
    url: "https://ibwheadlight.com/6910/sports/womens-hockey-is-here-to-stay/",
    category: "Sports",
    author: "Moe Sims",
    date: "April 17, 2026"
  },
  {
    url: "https://ibwheadlight.com/6929/sports/girls-flag-football-debuts-at-ibw/",
    category: "Sports",
    author: "Staff Writer",
    date: "April 17, 2026"
  },
  {
    url: "https://ibwheadlight.com/6886/sports/michigan-wolverines-etch-their-name-in-history-once-again/",
    category: "Sports",
    author: "Staff Writer",
    date: "April 15, 2026"
  },
  {
    url: "https://ibwheadlight.com/6961/news/a-headlight-investigative-report-suppression-of-free-speech-in-the-media/",
    category: "News",
    author: "Staff Writer",
    date: "April 21, 2026"
  },
  {
    url: "https://ibwheadlight.com/6949/news/ibw-to-hold-its-second-annual-unified-prom-this-month/",
    category: "News",
    author: "Staff Writer",
    date: "April 17, 2026"
  },
  {
    url: "https://ibwheadlight.com/6937/patton-pages/the-epstein-files-reveal-a-network-of-sexism-in-stem/",
    category: "Patton Pages",
    author: "Shara Coltoff",
    date: "April 17, 2026"
  },
  {
    url: "https://ibwheadlight.com/6925/patton-pages/three-ways-to-celebrate-earth-day-this-year/",
    category: "Patton Pages",
    author: "Staff Writer",
    date: "April 16, 2026"
  },
  {
    url: "https://ibwheadlight.com/6833/news/portland-students-walk-on-ice/",
    category: "News",
    author: "Staff Writer",
    date: "April 1, 2026"
  },
  {
    url: "https://ibwheadlight.com/6771/news/while-operation-metro-surge-pulls-back-on-ice-enforcement-in-minnesota-community-members-still-feel-their-presence/",
    category: "News",
    author: "Staff Writer",
    date: "March 6, 2026"
  },
  {
    url: "https://ibwheadlight.com/6901/features/peeling-back-the-curtain-on-bruce-mccleave-ibws-sound-engineering-teacher/",
    category: "Features",
    author: "Spencer Maudlin",
    date: "April 16, 2026"
  },
  {
    url: "https://ibwheadlight.com/6053/artsentertainment/what-to-do-about-wells/",
    category: "Arts & Entertainment",
    author: "Jonas Olson, Neea Mende",
    date: "October 24, 2025"
  }
];

/**
 * Fetch and parse article content from URL
 */
async function scrapeArticle(url) {
  try {
    console.log(`Fetching: ${url}`);
    const response = await fetch(url);
    const html = await response.text();
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    // Extract article content (adjust selectors based on actual site structure)
    const title = doc.querySelector('h1.entry-title, h1, .post-title')?.textContent?.trim() || 'Untitled';
    const content = doc.querySelector('.entry-content, article .content, .post-content')?.innerHTML || '';
    const excerpt = doc.querySelector('.entry-excerpt, .excerpt')?.textContent?.trim() ||
                   content.replace(/<[^>]*>/g, '').substring(0, 200) + '...';

    // Try to find featured image
    const imageElement = doc.querySelector('.entry-image img, .featured-image img, article img');
    const image = imageElement?.src || imageElement?.getAttribute('data-src') || '';

    return {
      title,
      content,
      excerpt,
      image
    };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error.message);
    return null;
  }
}

/**
 * Parse date string to Firestore timestamp
 */
function parseDate(dateString) {
  try {
    const date = new Date(dateString);
    return admin.firestore.Timestamp.fromDate(date);
  } catch {
    return admin.firestore.Timestamp.now();
  }
}

/**
 * Migrate a single article
 */
async function migrateArticle(articleMeta) {
  const scraped = await scrapeArticle(articleMeta.url);

  if (!scraped) {
    console.log(`❌ Failed to scrape: ${articleMeta.url}`);
    return null;
  }

  const article = {
    title: scraped.title,
    content: scraped.content,
    excerpt: scraped.excerpt,
    category: articleMeta.category,
    authors: articleMeta.author.split(',').map(a => a.trim()),
    status: 'published',
    publishedAt: parseDate(articleMeta.date),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    lastModified: admin.firestore.FieldValue.serverTimestamp(),
    image: scraped.image,
    originalUrl: articleMeta.url,
    views: 0,
    featured: false,
    migrated: true,
    migratedAt: admin.firestore.FieldValue.serverTimestamp()
  };

  try {
    const docRef = await db.collection('articles').add(article);
    console.log(`✅ Migrated: ${article.title} (ID: ${docRef.id})`);
    return docRef.id;
  } catch (error) {
    console.error(`❌ Error saving article "${article.title}":`, error.message);
    return null;
  }
}

/**
 * Main migration function
 */
async function migrateAllArticles() {
  console.log(`\n🚀 Starting migration of ${articlesToMigrate.length} articles...\n`);

  const results = {
    success: 0,
    failed: 0,
    total: articlesToMigrate.length
  };

  for (const article of articlesToMigrate) {
    const result = await migrateArticle(article);
    if (result) {
      results.success++;
    } else {
      results.failed++;
    }

    // Add delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n📊 Migration Complete!');
  console.log(`   Total: ${results.total}`);
  console.log(`   ✅ Success: ${results.success}`);
  console.log(`   ❌ Failed: ${results.failed}`);

  process.exit(0);
}

// Run migration
migrateAllArticles().catch(error => {
  console.error('Migration failed:', error);
  process.exit(1);
});
