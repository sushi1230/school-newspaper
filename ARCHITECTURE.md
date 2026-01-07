# 🧠 The Headlight — Secure & Modular Website System Architecture

## 🔐 Access Control & Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        PUBLIC ACCESS                            │
├─────────────────────────────────────────────────────────────────┤
│  🌐 Reader Page (/) - Everyone can access                      │
│  📰 News, Patton Pages, Features, Arts & Entertainment         │
│  🎙️ Podcast, About, Staff Page                                │
│  📱 Newsletter signup, Social media links                     │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        LOGIN GATEWAY                           │
├─────────────────────────────────────────────────────────────────┤
│  🔑 /login - Email/Password or Google OAuth                    │
│  🔐 Firebase Authentication                                     │
│  👤 Role-based redirect after login                            │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ROLE-BASED ACCESS CONTROL                   │
├─────────────────────────────────────────────────────────────────┤
│  👨‍💼 WRITER ROLE:                                              │
│  ├── /writer - Writers Dashboard                               │
│  ├── Google Drive integration                                  │
│  ├── Google Sheets assignment tracking                         │
│  └── Content submission system                                │
│                                                                 │
│  📝 EDITOR ROLE (includes Writer access):                      │
│  ├── /editor - Editorial Dashboard                             │
│  ├── Article management & approval                             │
│  ├── Layout customizer (drag & drop grid)                      │
│  ├── Video management                                          │
│  └── Writer productivity tracking                              │
│                                                                 │
│  ⚙️ ADMIN ROLE (includes Editor + Writer access):              │
│  ├── /admin - Admin Panel                                      │
│  ├── User role management                                      │
│  ├── System configuration                                      │
│  ├── Layout approval system                                    │
│  └── Analytics & reporting                                     │
└─────────────────────────────────────────────────────────────────┘
```

## 🧱 Modular Grid System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    LAYOUT EDITOR INTERFACE                     │
├─────────────────────────────────────────────────────────────────┤
│  🎛️ Drag & Drop Grid Builder                                   │
│  ├── react-grid-layout integration                            │
│  ├── Live preview mode                                        │
│  ├── Component library (ArticleCard, VideoCard, etc.)         │
│  └── Save/Discard changes                                     │
│                                                                 │
│  📊 Layout Data Structure (Firestore):                         │
│  {                                                             │
│    "homepage_layout": [                                        │
│      { "id": "hero", "x": 0, "y": 0, "w": 12, "h": 4 },      │
│      { "id": "news", "x": 0, "y": 5, "w": 8, "h": 6 },       │
│      { "id": "sidebar", "x": 8, "y": 5, "w": 4, "h": 6 }     │
│    ]                                                           │
│  }                                                             │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PUBLIC RENDERER                             │
├─────────────────────────────────────────────────────────────────┤
│  🎨 Reads layout JSON from database                            │
│  🧩 Renders components in grid positions                      │
│  📱 Responsive breakpoints                                     │
│  ⚡ Fast loading with React.lazy()                             │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Content Workflow System

```
┌─────────────────────────────────────────────────────────────────┐
│                        CONTENT PIPELINE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📝 WRITER WORKFLOW:                                           │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │
│  │ Assignment  │───▶│ Write Draft │───▶│ Submit for  │       │
│  │ (Sheets)    │    │ (Drive)     │    │ Review      │       │
│  └─────────────┘    └─────────────┘    └─────────────┘       │
│                                                                 │
│  📝 EDITOR WORKFLOW:                                           │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │
│  │ Review      │───▶│ Edit/Approve│───▶│ Publish to  │       │
│  │ Submission  │    │ Content     │    │ Public Site │       │
│  └─────────────┘    └─────────────┘    └─────────────┘       │
│                                                                 │
│  ⚙️ ADMIN WORKFLOW:                                            │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │
│  │ Manage      │───▶│ Configure   │───▶│ Monitor     │       │
│  │ Users/Roles │    │ System      │    │ Analytics   │       │
│  └─────────────┘    └─────────────┘    └─────────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

## 🛡️ Security Implementation

### Authentication Flow:
1. **Public Access**: No authentication required for reader pages
2. **Login Gateway**: Firebase Auth with role-based redirect
3. **Role Verification**: Middleware checks user roles on protected routes
4. **Session Management**: Persistent sessions with automatic logout

### Permission Matrix:
| Role    | Reader Pages | Writer Dashboard | Editor Dashboard | Admin Panel | Layout Editor |
|---------|-------------|-----------------|------------------|-------------|---------------|
| Public  | ✅          | ❌              | ❌               | ❌           | ❌            |
| Writer  | ✅          | ✅              | ❌               | ❌           | ❌            |
| Editor  | ✅          | ✅              | ✅               | ❌           | ✅            |
| Admin   | ✅          | ✅              | ✅               | ✅           | ✅            |

## 🧩 Component Architecture

### Reusable Components:
- `<ArticleCard />` - Compact article display
- `<VideoCard />` - Video player integration
- `<GridSection />` - Flexible content containers
- `<CompactHeader />` - Minimal navigation
- `<DashboardPanel />` - Admin/Editor interfaces
- `<LoginForm />` - Authentication gateway
- `<LayoutEditor />` - Drag & drop grid builder

### Design System:
- **Spacing**: 8px/12px grid system
- **Typography**: Compact, scannable fonts
- **Colors**: CSS custom properties for theming
- **Layout**: CSS Grid + Flexbox for responsiveness
- **Animations**: Subtle transitions and micro-interactions

## 🚀 Technology Stack

### Frontend:
- **React** + **Vite** for fast development
- **React Router** for client-side routing
- **Tailwind CSS** for utility-first styling
- **react-grid-layout** for drag & drop functionality
- **Framer Motion** for smooth animations

### Backend:
- **Firebase** for authentication and database
- **Firestore** for real-time data sync
- **Firebase Storage** for file uploads
- **Google APIs** for Drive/Sheets integration

### Deployment:
- **Vercel** for frontend hosting
- **Firebase Hosting** as alternative
- **GitHub Actions** for CI/CD

## 📊 Performance Optimizations

### Loading Strategy:
- **Code Splitting**: Route-based lazy loading
- **Image Optimization**: WebP format with fallbacks
- **Caching**: Service worker for offline functionality
- **CDN**: Static assets served from edge locations

### SEO & Accessibility:
- **Meta Tags**: Dynamic SEO optimization
- **Semantic HTML**: Proper heading structure
- **ARIA Labels**: Screen reader compatibility
- **Keyboard Navigation**: Full accessibility support

---

**This architecture provides a professional, scalable foundation for a modern digital newsroom that balances security, flexibility, and user experience.**
