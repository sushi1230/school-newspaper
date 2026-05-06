// Retry failed article migration
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';
import fetch from 'node-fetch';
import { JSDOM } from 'jsdom';
import 'dotenv/config';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const failedArticle = {
  url: "https://ibwheadlight.com/6980/artsentertainment/how-two-of-the-biggest-cities-sculpted-the-prince-of-avant-garde-rap-a-profile-on-mike/",
  category: "Arts & Entertainment",
  author: "Vince Pascual",
  date: "April 29, 2026"
};

async function scrapeArticle(url) {
  try {
    console.log(`Fetching: ${url}`);
    const response = await fetch(url);
    const html = await response.text();
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const title = doc.querySelector('h1.entry-title, h1.post-title, h1')?.textContent?.trim() || 'Untitled';
    const contentElement = doc.querySelector('.entry-content, article .content, .post-content, .article-content');
    const content = contentElement?.innerHTML || '';
    const textContent = contentElement?.textContent?.trim() || '';
    const excerpt = textContent.substring(0, 200).trim() + (textContent.length > 200 ? '...' : '');
    const imageElement = doc.querySelector('.entry-image img, .featured-image img, .wp-post-image, article img');
    let image = '';
    if (imageElement) {
      image = imageElement.src || imageElement.getAttribute('data-src') || imageElement.getAttribute('data-lazy-src') || '';
    }

    return { title, content, excerpt, image };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error.message);
    return null;
  }
}

function parseDate(dateString) {
  try {
    const date = new Date(dateString);
    return Timestamp.fromDate(date);
  } catch {
    return Timestamp.now();
  }
}

async function retryArticle() {
  console.log('Retrying failed article...\n');

  const scraped = await scrapeArticle(failedArticle.url);

  if (!scraped) {
    console.log('Failed to scrape article');
    process.exit(1);
  }

  const article = {
    title: scraped.title,
    content: scraped.content,
    excerpt: scraped.excerpt,
    category: failedArticle.category,
    authors: failedArticle.author.split(',').map(a => a.trim()),
    status: 'published',
    publishedAt: parseDate(failedArticle.date),
    createdAt: Timestamp.now(),
    lastModified: Timestamp.now(),
    image: scraped.image,
    originalUrl: failedArticle.url,
    views: 0,
    featured: false,
    migrated: true,
    migratedAt: Timestamp.now()
  };

  try {
    const docRef = await addDoc(collection(db, 'articles'), article);
    console.log(`SUCCESS! Migrated: ${article.title} (ID: ${docRef.id})`);
    process.exit(0);
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    process.exit(1);
  }
}

retryArticle();
