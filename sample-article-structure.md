# Sample Migrated Article Structure

Based on the migration of "Coachella 2026: A Desert Runway" (ID: J884CYnhAYiauHjlI08E)

## Article Metadata

```
Title: Coachella 2026: A Desert Runway
Category: Arts & Entertainment
Authors: ["Naya Delobel Audras"]
Publication Date: April 29, 2026
Status: published
```

## Content Fields

### Title
```
"Coachella 2026: A Desert Runway"
```

### Excerpt (First 200 chars)
```
"The article examines fashion at Coachella 2026, analyzing celebrity and attendee styling choices. The Jenners wore all-white simplistic looks that influenced others toward comfort-focused fashion..."
```

### Authors
```javascript
["Naya Delobel Audras"]
```

### Category
```
"Arts & Entertainment"
```

### Featured Image
```
https://ibwheadlight.com/wp-content/uploads/2026/04/Screenshot-2026-04-29-13.52.37.png
```

### Original URL
```
https://ibwheadlight.com/6998/artsentertainment/coachella-2026-a-desert-runway/
```

### Status Flags
```javascript
{
  status: "published",
  featured: false,
  migrated: true,
  views: 0
}
```

### Timestamps
```javascript
{
  publishedAt: Timestamp(April 29, 2026),
  createdAt: Timestamp(April 30, 2026),
  lastModified: Timestamp(April 30, 2026),
  migratedAt: Timestamp(April 30, 2026)
}
```

## Full Article Content Structure

The migrated articles preserve the original HTML structure from ibwheadlight.com, including:

- Paragraph formatting
- Image references
- Links to related content
- Embedded media (when present)
- Author bylines
- Publication dates

### Key Article Topics

**Coachella 2026: A Desert Runway** covers:
- Jenner family's all-white minimalist aesthetic
- Karol G as first Latina headliner in Colombian flag colors
- Sabrina Carpenter's red Dior mini dress performance ("Sabrinawood")
- Addison Rae's Britney Spears-inspired bodysuit
- Festival fashion trends: fringes, cowboy boots, maximalist jewelry
- Controversial outfits: Teyana Taylor's chain mail, Central Cee's designer wear

## Data Integrity Features

1. **Migration Tracking**: All articles tagged with `migrated: true`
2. **Original Source**: `originalUrl` preserves link to source article
3. **Timestamp Preservation**: Original `publishedAt` date maintained
4. **Author Attribution**: Multiple authors supported via array
5. **Content Preservation**: Full HTML content retained
6. **Image URLs**: Direct links to original image sources

## Usage in Application

### Querying Migrated Articles
```javascript
// Get all migrated articles
const migratedQuery = query(
  collection(db, 'articles'),
  where('migrated', '==', true),
  orderBy('publishedAt', 'desc')
);

// Get by category
const categoryQuery = query(
  collection(db, 'articles'),
  where('category', '==', 'Arts & Entertainment'),
  where('migrated', '==', true)
);

// Get published only
const publishedQuery = query(
  collection(db, 'articles'),
  where('status', '==', 'published'),
  where('migrated', '==', true)
);
```

### Display Recommendations

1. **Title Display**: Show article title prominently
2. **Author Byline**: Join authors array with commas
3. **Publication Date**: Format publishedAt for display
4. **Category Badge**: Display category as a colored tag/badge
5. **Featured Image**: Use as hero image or thumbnail
6. **Migration Badge**: Optionally show "From Archives" badge for migrated content
7. **Original Link**: Include "View Original" link using originalUrl

## Notes for Developers

- **Title Issue**: Some articles may show "The Headlight" as title due to HTML parsing - these should be manually corrected
- **Image Hosting**: Consider migrating images to Firebase Storage for better control and CDN benefits
- **Content Sanitization**: HTML content should be sanitized before display to prevent XSS
- **Responsive Images**: Featured images should use responsive img tags or srcset
- **SEO**: Add meta descriptions using excerpt field
