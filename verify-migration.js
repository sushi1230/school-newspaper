// Verify migrated articles in Firestore
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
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

async function verifyMigration() {
  console.log('Verifying migrated articles in Firestore...\n');

  try {
    // Query for all migrated articles
    const q = query(
      collection(db, 'articles'),
      where('migrated', '==', true),
      orderBy('publishedAt', 'desc')
    );

    const querySnapshot = await getDocs(q);

    console.log(`Found ${querySnapshot.size} migrated articles:\n`);
    console.log('='.repeat(80));

    const articles = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      articles.push({
        id: doc.id,
        title: data.title,
        category: data.category,
        authors: data.authors,
        publishedAt: data.publishedAt.toDate().toLocaleDateString(),
        status: data.status,
        originalUrl: data.originalUrl,
        hasContent: !!data.content,
        hasImage: !!data.image
      });
    });

    // Group by category
    const byCategory = articles.reduce((acc, article) => {
      if (!acc[article.category]) {
        acc[article.category] = [];
      }
      acc[article.category].push(article);
      return acc;
    }, {});

    // Print by category
    for (const [category, categoryArticles] of Object.entries(byCategory)) {
      console.log(`\n${category} (${categoryArticles.length} articles):`);
      console.log('-'.repeat(80));
      categoryArticles.forEach(article => {
        console.log(`  [${article.publishedAt}] ${article.title}`);
        console.log(`    ID: ${article.id}`);
        console.log(`    Authors: ${article.authors.join(', ')}`);
        console.log(`    Status: ${article.status}`);
        console.log(`    Has content: ${article.hasContent ? 'Yes' : 'No'}`);
        console.log(`    Has image: ${article.hasImage ? 'Yes' : 'No'}`);
        console.log(`    URL: ${article.originalUrl}`);
        console.log('');
      });
    }

    console.log('='.repeat(80));
    console.log(`\nSummary:`);
    console.log(`  Total migrated articles: ${articles.length}`);
    console.log(`  Articles with content: ${articles.filter(a => a.hasContent).length}`);
    console.log(`  Articles with images: ${articles.filter(a => a.hasImage).length}`);
    console.log(`  Published articles: ${articles.filter(a => a.status === 'published').length}`);
    console.log(`\nCategories:`);
    for (const [category, categoryArticles] of Object.entries(byCategory)) {
      console.log(`  ${category}: ${categoryArticles.length}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error verifying migration:', error);
    process.exit(1);
  }
}

verifyMigration();
