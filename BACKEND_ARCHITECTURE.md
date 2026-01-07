# Backend Architecture Documentation

## Overview

The backend has been reorganized into a clean, layered architecture that separates concerns and makes the codebase more maintainable.

## New Structure

```
src/
├── api/                      # API Layer - External service integrations
│   ├── firebase/
│   │   ├── config.js        # Firebase initialization
│   │   ├── auth.js          # Authentication methods
│   │   ├── firestore.js     # Database operations
│   │   ├── storage.js       # File storage operations
│   │   └── index.js         # Re-exports
│   └── index.js             # API layer exports
│
├── lib/                      # Business Logic Layer
│   ├── services/            # Service layer (business logic)
│   │   ├── articleService.js
│   │   ├── staffService.js
│   │   └── index.js
│   ├── models/              # Data models and constants
│   │   └── constants.js
│   └── index.js
│
└── hooks/                    # React Hooks Layer
    ├── useArticles.js
    ├── useStaff.js
    └── useWorkflow.js
```

## Architecture Layers

### 1. API Layer (`src/api/`)

**Purpose**: Handle all external API calls (Firebase, Google Drive, etc.)

**Responsibilities**:
- Initialize external services
- Make raw API calls
- Handle connection errors
- Return promises

**Example**:
```javascript
import { addDocument } from '../api/firebase/firestore'

// Direct database operation
const id = await addDocument('articles', { title: 'New Article' })
```

### 2. Service Layer (`src/lib/services/`)

**Purpose**: Business logic and data operations

**Responsibilities**:
- Implement business rules
- Coordinate multiple API calls
- Transform data
- Validate inputs
- Handle complex operations

**Example**:
```javascript
import { createArticle } from '../lib/services/articleService'

// Business logic with validation and defaults
const id = await createArticle({
  title: 'New Article',
  category: 'News',
  status: 'Draft'
})
```

### 3. Hooks Layer (`src/hooks/`)

**Purpose**: React integration layer

**Responsibilities**:
- Manage component state
- Handle subscriptions/unsubscriptions
- Provide data to components
- Error handling for UI

**Example**:
```javascript
import { useArticles } from '../hooks/useArticles'

function MyComponent() {
  const { articles, loading, error, createArticle } = useArticles()
  // Use in component
}
```

## Key Benefits

### 1. Separation of Concerns
- API calls separated from business logic
- Business logic separated from UI state
- Each layer has a single responsibility

### 2. Reusability
- Services can be used across multiple components
- API methods can be used by multiple services
- Consistent patterns throughout

### 3. Testability
- Each layer can be tested independently
- Mock external APIs easily
- Test business logic without Firebase

### 4. Maintainability
- Easy to find and fix bugs
- Clear where to add new features
- Changes in one layer don't affect others

## Usage Examples

### Creating an Article

```javascript
// OLD WAY (Mixed concerns)
import { db } from '../firebase'
import { addDoc, collection } from 'firebase/firestore'

const ref = await addDoc(collection(db, 'articles'), {
  title: title,
  // ... manual setup of all fields
})

// NEW WAY (Clean separation)
import { createArticle } from '../lib/services/articleService'

const id = await createArticle({
  title: 'My Article',
  category: 'News'
  // Service handles defaults and validation
})
```

### Using in Components

```javascript
// In a React component
import { useArticles } from '../hooks/useArticles'

function ArticlesList() {
  const { articles, loading, error, createArticle } = useArticles()

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      {articles.map(article => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  )
}
```

## Migration Guide

### Step 1: Update Firebase imports

**OLD**:
```javascript
import { auth, db } from '../firebase'
```

**NEW**:
```javascript
import { auth, db } from '../api/firebase'
```

### Step 2: Use services instead of direct API calls

**OLD**:
```javascript
await addDoc(collection(db, 'articles'), articleData)
```

**NEW**:
```javascript
import { createArticle } from '../lib/services/articleService'
await createArticle(articleData)
```

### Step 3: Update hook imports (once migrated)

**OLD**:
```javascript
import { useArticles } from '../hooks/useArticles'
```

**NEW** (once migrated):
```javascript
import { useArticles } from '../hooks/useArticles'
// Same import, but now uses new service layer
```

## File Organization

### API Files
- Keep API files thin - just make the call
- No business logic
- No data transformation beyond what the API requires
- Handle connection errors

### Service Files
- Group related operations together
- Include validation and business rules
- Transform data as needed
- Well-documented functions

### Hook Files
- Manage React state
- Subscribe/unsubscribe properly
- Provide clean interface to components
- Handle loading and error states

## Constants

All shared constants are in `src/lib/models/constants.js`:

```javascript
import { COLLECTIONS, ARTICLE_STATUS, STAFF_ROLES } from '../lib/models/constants'

// Use constants instead of magic strings
await updateDocument(COLLECTIONS.ARTICLES, id, {
  status: ARTICLE_STATUS.PUBLISHED
})
```

## Best Practices

1. **Always use the service layer** - Don't call API directly from components
2. **Use constants** - No magic strings for collection names, statuses, etc.
3. **Handle errors gracefully** - Every layer should handle its errors appropriately
4. **Document complex logic** - Add comments for business rules
5. **Keep functions focused** - Each function should do one thing well

## Testing Strategy

### Unit Tests
- Test services with mocked API calls
- Test utilities in isolation
- Test data transformations

### Integration Tests
- Test API layer with Firebase emulator
- Test full flow from hook to database

### Component Tests
- Test components with mocked hooks
- Test user interactions

## Future Enhancements

1. Add TypeScript for type safety
2. Add API caching layer
3. Add offline support
4. Add API rate limiting
5. Add request/response logging
6. Add performance monitoring
