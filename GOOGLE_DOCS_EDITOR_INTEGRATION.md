# Google Docs Integration in Rich Text Editor

## Overview

The EnhancedRichTextEditor now includes Google Docs integration, allowing you to create and link Google Docs directly from the editor toolbar.

## Features

### 1. Create New Google Doc
- Click the **"➕ New Doc"** button (green)
- Enter a document title when prompted
- A new Google Doc will be created in your configured Drive folder
- The doc link will be automatically inserted into the editor
- The doc will open in a new browser tab

### 2. Link Existing Google Doc
- Click the **"📄 Google Docs"** button (blue)
- Paste a Google Docs URL
- Press Enter or click "Link Doc"
- The doc link will be inserted into the editor

## Toolbar Layout (Fixed for No Overlap)

The toolbar now properly wraps on smaller screens with these improvements:
- All button groups use `flexWrap: 'wrap'`
- Buttons have `whiteSpace: 'nowrap'` to prevent text wrapping
- Input fields have `flex: '1 1 200px'` for responsive sizing
- Separators use `alignSelf: 'stretch'` for proper height

### Button Groups (Left to Right):
1. **Text Formatting**: Bold, Italic, Underline
2. **Headings**: H1, H2, H3, P
3. **Lists**: Bullet List, Numbered List
4. **Alignment**: Left, Center, Right
5. **Media**:
   - 🖼️ Image
   - 🔗 Link
   - ▶️ Video
   - 📄 Google Docs (NEW - blue)
   - ➕ New Doc (NEW - green)
6. **Utilities**: Clear Formatting

## Requirements

### For Creating New Docs:
- User must be signed in
- Firebase Cloud Functions must be deployed
- Google Cloud service account configured
- Environment variables set:
  - `GOOGLE_CLIENT_EMAIL`
  - `GOOGLE_PRIVATE_KEY`
  - `DRIVE_FOLDER_ID`

### For Linking Existing Docs:
- No special requirements
- Simply paste any Google Docs URL

## Usage Example

```jsx
import EnhancedRichTextEditor from './components/EnhancedRichTextEditor'

function MyComponent() {
  const [content, setContent] = useState('')

  return (
    <EnhancedRichTextEditor
      value={content}
      onChange={setContent}
      placeholder="Start writing..."
    />
  )
}
```

## Technical Details

### Google Docs Service Integration
- Uses `googleDocsService.createArticleDoc(title)` to create new docs
- Extracts doc ID from URLs using regex pattern
- Inserts styled link elements into the editor
- Links open in new tabs with `target="_blank"`

### Link Formatting
- Color: `#2563eb` (blue)
- Style: Underlined
- Icon: 📄 (document emoji)
- Display: Inline-block with margin

## Troubleshooting

### "Failed to create Google Doc"
- Check Firebase authentication
- Verify Cloud Functions are deployed
- Check service account permissions

### "Invalid Google Docs URL"
- URL must be in format: `https://docs.google.com/document/d/{DOC_ID}/...`
- Copy the URL from your browser's address bar

### Buttons Overlapping
- If buttons still overlap, try:
  - Increasing container width
  - Reducing button padding
  - Hiding less-used buttons on mobile

## Next Steps

- Add Google Docs sync functionality
- Support Google Sheets embedding
- Add collaborative editing indicators
- Implement auto-save to Google Docs
