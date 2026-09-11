#!/usr/bin/env node
/**
 * Add Sample Article to Firestore
 * Run: node add-sample-article.js
 */

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore'

const config = {
  apiKey: "AIzaSyDiUNo4Xsx9A2JxwcjT45yg2GMxZleNHt0",
  authDomain: "ibwheadlight-ee5a7.firebaseapp.com",
  projectId: "ibwheadlight-ee5a7",
  storageBucket: "ibwheadlight-ee5a7.firebasestorage.app",
  messagingSenderId: "956425352524",
  appId: "1:956425352524:web:fccfe42b81a95be0d70be9"
}

console.log('📝 Adding sample articles to Firestore...\n')

const app = initializeApp(config)
const db = getFirestore(app)

const sampleArticles = [
  {
    title: "The Headlight Goes Digital: A New Era for Student Journalism",
    content: `<h2>Welcome to Our New Digital Platform</h2>

<p>After months of planning and development, The Headlight is proud to announce the launch of our new digital newspaper platform. This marks a significant milestone in our school's journalism history and opens up exciting new possibilities for how we share stories with our community.</p>

<h3>Why Digital?</h3>

<p>In an increasingly connected world, a digital-first approach allows us to:</p>

<ul>
<li>Publish stories immediately as news breaks</li>
<li>Reach students, parents, and alumni anywhere, anytime</li>
<li>Include multimedia content like photos, videos, and podcasts</li>
<li>Reduce environmental impact by cutting paper waste</li>
<li>Archive our history in a searchable, accessible format</li>
</ul>

<h3>What's Next?</h3>

<p>We're just getting started! In the coming weeks, you can expect:</p>

<ul>
<li>Daily news updates from around campus</li>
<li>In-depth features on student life and achievements</li>
<li>Opinion pieces on issues that matter to our community</li>
<li>Sports coverage and game recaps</li>
<li>Arts and entertainment reviews</li>
</ul>

<p>We invite you to explore the site, read our stories, and share your feedback. This newspaper belongs to you—our readers—and we want to hear what matters to you.</p>

<p><em>The Editorial Team</em></p>`,
    excerpt: "After months of planning, The Headlight launches its new digital platform, marking a new era for student journalism at our school.",
    author: "Editorial Team",
    writers: ["Editorial Team"],
    editors: ["Lauren", "Eloise"],
    status: "published",
    category: "Campus News",
    featured: true,
    imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    publishedAt: Timestamp.now(),
    views: 0,
    comments: 0,
    tags: ["digital", "announcement", "journalism"]
  },
  {
    title: "Student Voices Matter: Why Your Stories Deserve to Be Told",
    content: `<p>Every student has a story worth sharing. Whether it's overcoming a challenge, achieving a goal, or simply experiencing the daily joys and struggles of school life—your voice matters.</p>

<p>At The Headlight, our mission is to amplify student voices and create a platform where everyone can see themselves represented. We believe that journalism isn't just about reporting news; it's about building community and understanding.</p>

<h3>How You Can Get Involved</h3>

<p>You don't need to be a journalism major or a professional writer to contribute. If you have something to say, we want to hear it.</p>

<ul>
<li><strong>Submit a Story:</strong> Share your experiences, opinions, or creative work</li>
<li><strong>Join the Team:</strong> Become a reporter, photographer, or editor</li>
<li><strong>Give Feedback:</strong> Let us know what stories you want to read</li>
<li><strong>Share Articles:</strong> Help us reach more readers by sharing stories you love</li>
</ul>

<p>Together, we can build a newspaper that truly reflects our diverse school community.</p>`,
    excerpt: "Every student has a story worth sharing. Learn how you can contribute to The Headlight and make your voice heard.",
    author: "Lauren D.",
    writers: ["Lauren"],
    editors: ["Eloise"],
    status: "published",
    category: "Opinion",
    featured: false,
    imageUrl: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=400&fit=crop",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    publishedAt: Timestamp.now(),
    views: 0,
    comments: 0,
    tags: ["student voice", "community", "opinion"]
  },
  {
    title: "Spring Sports Season Preview: Teams Gear Up for Competition",
    content: `<p>As spring arrives, our school's athletic teams are ramping up for what promises to be an exciting season of competition.</p>

<h3>Baseball Team Eyes Championship</h3>

<p>Coming off a strong fall performance, the baseball team is focused on improving their batting average and defensive plays. Coach Martinez says the team has been "working harder than ever" in practice.</p>

<h3>Track and Field Ready to Run</h3>

<p>The track team welcomed 15 new members this year, bringing fresh energy and talent to both sprinting and distance events. Senior captain Jamie Chen says the team chemistry is "the best it's ever been."</p>

<h3>Soccer Squad Aims High</h3>

<p>With several returning varsity players, the soccer team is optimistic about their chances this season. The team has been focusing on teamwork and strategic plays during their intensive training sessions.</p>

<p>Stay tuned for game schedules, recaps, and player profiles throughout the season!</p>`,
    excerpt: "Spring sports season is here! Get the latest updates on baseball, track and field, soccer, and more as our teams prepare for competition.",
    author: "Sports Desk",
    writers: ["Sports Team"],
    editors: ["Maggie"],
    status: "published",
    category: "Sports",
    featured: false,
    imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=400&fit=crop",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    publishedAt: Timestamp.now(),
    views: 0,
    comments: 0,
    tags: ["sports", "spring", "athletics"]
  },
  {
    title: "Behind the Scenes: How The Headlight Newsroom Works",
    content: `<p>Ever wondered how a school newspaper comes together? Let's take you behind the scenes of The Headlight newsroom.</p>

<h3>Story Ideas and Pitches</h3>

<p>Every week, our editorial team meets to discuss story ideas. Writers pitch topics they're passionate about, and editors help shape those ideas into compelling articles. We prioritize stories that matter to our school community.</p>

<h3>Reporting and Writing</h3>

<p>Once a story is assigned, reporters conduct interviews, research facts, and gather information. Writing can take anywhere from a few hours to several days, depending on the complexity of the story.</p>

<h3>Editing Process</h3>

<p>Every article goes through multiple rounds of editing. We check for accuracy, clarity, grammar, and style. Our goal is to publish journalism we can be proud of.</p>

<h3>Publication</h3>

<p>Thanks to our digital platform, we can publish stories as soon as they're ready. This means breaking news can reach readers within hours instead of days.</p>

<p>Want to join our team? We're always looking for new voices and perspectives!</p>`,
    excerpt: "Take a behind-the-scenes look at how The Headlight newsroom operates, from story pitches to publication.",
    author: "Eloise B.",
    writers: ["Eloise"],
    editors: ["Lauren"],
    status: "published",
    category: "Features",
    featured: false,
    imageUrl: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&h=400&fit=crop",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    publishedAt: Timestamp.now(),
    views: 0,
    comments: 0,
    tags: ["journalism", "behind the scenes", "features"]
  },
  {
    title: "Test Draft Article (Not Published)",
    content: "<p>This is a draft article that's not visible to the public. Only editors can see it.</p>",
    excerpt: "A test draft to show how unpublished articles work.",
    author: "Test Writer",
    writers: ["Test"],
    editors: ["Test"],
    status: "draft",
    category: "Campus News",
    featured: false,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    views: 0,
    comments: 0,
    tags: ["test"]
  }
]

async function addArticles() {
  let successCount = 0
  let errorCount = 0

  for (const article of sampleArticles) {
    try {
      const docRef = await addDoc(collection(db, 'articles'), article)
      console.log(`✅ Added: "${article.title}"`)
      console.log(`   ID: ${docRef.id}`)
      console.log(`   Status: ${article.status}`)
      console.log(`   Category: ${article.category}`)
      console.log('')
      successCount++
    } catch (error) {
      console.error(`❌ Failed to add: "${article.title}"`)
      console.error(`   Error: ${error.message}`)
      console.log('')
      errorCount++
    }
  }

  console.log('─────────────────────────────────────────')
  console.log(`✅ Successfully added: ${successCount} articles`)
  if (errorCount > 0) {
    console.log(`❌ Failed to add: ${errorCount} articles`)
  }
  console.log('─────────────────────────────────────────')
  console.log('')
  console.log('🌐 View your articles at:')
  console.log('   https://ibwheadlight-ee5a7.web.app')
  console.log('')
  console.log('📊 View in Firestore:')
  console.log('   https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore')

  process.exit(errorCount > 0 ? 1 : 0)
}

addArticles().catch((error) => {
  console.error('❌ Fatal error:', error)
  process.exit(1)
})
