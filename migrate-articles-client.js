// Article Migration Script - Client SDK Version
// Migrates articles from old ibwheadlight.com to new Firebase database

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';
import fetch from 'node-fetch';
import { JSDOM } from 'jsdom';
import 'dotenv/config';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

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

    // Extract article title
    const title = doc.querySelector('h1.entry-title, h1.post-title, h1')?.textContent?.trim() || 'Untitled';

    // Extract article content
    const contentElement = doc.querySelector('.entry-content, article .content, .post-content, .article-content');
    const content = contentElement?.innerHTML || '';

    // Create excerpt from content
    const textContent = contentElement?.textContent?.trim() || '';
    const excerpt = textContent.substring(0, 200).trim() + (textContent.length > 200 ? '...' : '');

    // Try to find featured image
    const imageElement = doc.querySelector('.entry-image img, .featured-image img, .wp-post-image, article img');
    let image = '';
    if (imageElement) {
      image = imageElement.src || imageElement.getAttribute('data-src') || imageElement.getAttribute('data-lazy-src') || '';
    }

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
    return Timestamp.fromDate(date);
  } catch {
    return Timestamp.now();
  }
}

/**
 * Migrate a single article
 */
async function migrateArticle(articleMeta) {
  const scraped = await scrapeArticle(articleMeta.url);

  if (!scraped) {
    console.log(`Failed to scrape: ${articleMeta.url}`);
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
    createdAt: Timestamp.now(),
    lastModified: Timestamp.now(),
    image: scraped.image,
    originalUrl: articleMeta.url,
    views: 0,
    featured: false,
    migrated: true,
    migratedAt: Timestamp.now()
  };

  try {
    const docRef = await addDoc(collection(db, 'articles'), article);
    console.log(`Migrated: ${article.title} (ID: ${docRef.id})`);
    return docRef.id;
  } catch (error) {
    console.error(`Error saving article "${article.title}":`, error.message);
    return null;
  }
}

/**
 * Main migration function
 */
async function migrateAllArticles() {
  console.log(`\nStarting migration of ${articlesToMigrate.length} articles...\n`);

  const results = {
    success: 0,
    failed: 0,
    total: articlesToMigrate.length,
    articles: []
  };

  for (const article of articlesToMigrate) {
    const result = await migrateArticle(article);
    if (result) {
      results.success++;
      results.articles.push({
        id: result,
        url: article.url,
        title: article.author,
        status: 'success'
      });
    } else {
      results.failed++;
      results.articles.push({
        url: article.url,
        status: 'failed'
      });
    }

    // Add delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n===== Migration Complete! =====');
  console.log(`Total: ${results.total}`);
  console.log(`Success: ${results.success}`);
  console.log(`Failed: ${results.failed}`);
  console.log('\nSuccessfully migrated articles:');
  results.articles.filter(a => a.status === 'success').forEach(a => {
    console.log(`  - ${a.url} (ID: ${a.id})`);
  });

  if (results.failed > 0) {
    console.log('\nFailed articles:');
    results.articles.filter(a => a.status === 'failed').forEach(a => {
      console.log(`  - ${a.url}`);
    });
  }

  process.exit(0);
}

// Run migration
migrateAllArticles().catch(error => {
  console.error('Migration failed:', error);
  process.exit(1);
});
