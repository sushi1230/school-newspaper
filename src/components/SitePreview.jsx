import { useState } from 'react'

// Each block represents a real component on the site
const COMPONENTS = [
  {
    id: 'header',
    name: 'Header',
    file: 'src/components/Header.jsx',
    description: 'Site logo, navigation links, search bar, login button, dark mode toggle',
    editTab: 'settings',
    height: 56,
    color: '#6366f1',
    zone: 'full',
  },
  {
    id: 'newsticker',
    name: 'NewsTicker',
    file: 'src/components/NewsTicker.jsx',
    description: 'Scrolling ticker bar beneath the header — shows latest headlines',
    editTab: 'settings',
    height: 32,
    color: '#8b5cf6',
    zone: 'full',
  },
  {
    id: 'featured',
    name: 'FeaturedArticle',
    file: 'src/components/FeaturedArticle.jsx',
    description: 'Hero banner with rotating featured articles, large image, title, and excerpt',
    editTab: 'content',
    height: 180,
    color: '#0ea5e9',
    zone: 'full',
  },
  {
    id: 'topstories',
    name: 'ArticleCard (Top Stories)',
    file: 'src/components/ArticleCard.jsx',
    description: '3-column grid of top story cards — image, category, title, author, date',
    editTab: 'content',
    height: 120,
    color: '#10b981',
    zone: 'main',
  },
  {
    id: 'latestnews',
    name: 'ArticleGrid (Latest News)',
    file: 'src/components/ArticleGrid.jsx',
    description: 'Responsive grid of article cards for the Latest News section',
    editTab: 'content',
    height: 140,
    color: '#10b981',
    zone: 'main',
  },
  {
    id: 'popular',
    name: 'PopularStories',
    file: 'src/components/PopularStories.jsx',
    description: 'Sidebar-style list of most-viewed articles',
    editTab: 'settings',
    height: 100,
    color: '#f59e0b',
    zone: 'sidebar',
  },
  {
    id: 'poll',
    name: 'Poll',
    file: 'src/components/Poll.jsx',
    description: 'Reader poll widget — question, options, vote button',
    editTab: 'content',
    height: 100,
    color: '#f59e0b',
    zone: 'sidebar',
  },
  {
    id: 'donationbox',
    name: 'DonationBox',
    file: 'src/components/DonationBox.jsx',
    description: 'Support the paper donation/tip call-to-action',
    editTab: 'settings',
    height: 80,
    color: '#ec4899',
    zone: 'sidebar',
  },
  {
    id: 'footer',
    name: 'Footer',
    file: 'src/components/Footer.jsx',
    description: 'Site footer — links, copyright, social media icons',
    editTab: 'settings',
    height: 80,
    color: '#6b7280',
    zone: 'full',
  },
]

const OTHER_PAGES = [
  { name: 'ArticlePage', file: 'src/pages/ArticlePage.jsx', description: 'Full article view — headline, byline, body, comments' },
  { name: 'Staff', file: 'src/pages/Staff.jsx', description: 'Staff directory with department filters' },
  { name: 'Login', file: 'src/pages/Login.jsx', description: 'Sign in / sign up page' },
  { name: 'News / Category', file: 'src/pages/News.jsx', description: 'Section pages (News, Features, A&E, etc.)' },
  { name: 'WritersDashboard', file: 'src/pages/WritersDashboard.jsx', description: 'Dashboard for writers to manage their articles' },
  { name: 'EditorialDashboard', file: 'src/pages/EditorialDashboard.jsx', description: 'Editor workflow — review, approve, publish articles' },
  { name: 'MobileNav', file: 'src/components/MobileNav.jsx', description: 'Slide-out navigation menu on mobile' },
  { name: 'Comments', file: 'src/components/Comments.jsx', description: 'Comment thread on article pages' },
  { name: 'SearchPage', file: 'src/pages/SearchPage.jsx', description: 'Full-text article search results' },
  { name: 'About', file: 'src/pages/About.jsx', description: 'About the Headlight page' },
]

function ComponentBlock({ comp, selected, onClick }) {
  const isSelected = selected?.id === comp.id
  return (
    <div
      onClick={() => onClick(comp)}
      style={{
        position: 'relative',
        height: comp.height,
        backgroundColor: isSelected ? comp.color : comp.color + '22',
        border: `2px solid ${comp.color}`,
        borderRadius: 6,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        gap: 8,
        transition: 'all 0.15s',
        userSelect: 'none',
      }}
    >
      <span style={{
        fontSize: 11,
        fontWeight: 700,
        color: isSelected ? 'white' : comp.color,
        fontFamily: 'monospace',
        whiteSpace: 'nowrap',
      }}>
        &lt;{comp.name}&gt;
      </span>
      {!isSelected && (
        <span style={{ fontSize: 11, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          — {comp.description.split('—')[0].split(',')[0]}
        </span>
      )}
    </div>
  )
}

export default function SitePreview({ onNavigate }) {
  const [selected, setSelected] = useState(null)

  const fullWidth = COMPONENTS.filter(c => c.zone === 'full')
  const mainZone = COMPONENTS.filter(c => c.zone === 'main')
  const sidebarZone = COMPONENTS.filter(c => c.zone === 'sidebar')

  // Insert main+sidebar between FeaturedArticle and footer
  const topFull = fullWidth.filter(c => c.id !== 'footer')
  const footerComp = fullWidth.find(c => c.id === 'footer')

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Site Blueprint</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Click any component to see its details and edit options.
          </p>
        </div>
        <a href="/" target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 13 }}>
          Open Live Site
        </a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

        {/* Left: Visual blueprint */}
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
            Homepage Layout
          </div>

          {/* Full-width top components */}
          {topFull.map(comp => (
            <ComponentBlock key={comp.id} comp={comp} selected={selected} onClick={setSelected} />
          ))}

          {/* Main + Sidebar */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 6 }}>
            <div style={{ display: 'grid', gap: 6 }}>
              {mainZone.map(comp => (
                <ComponentBlock key={comp.id} comp={comp} selected={selected} onClick={setSelected} />
              ))}
            </div>
            <div style={{ display: 'grid', gap: 6, alignContent: 'start' }}>
              {sidebarZone.map(comp => (
                <ComponentBlock key={comp.id} comp={comp} selected={selected} onClick={setSelected} />
              ))}
            </div>
          </div>

          {/* Footer */}
          {footerComp && (
            <ComponentBlock comp={footerComp} selected={selected} onClick={setSelected} />
          )}
        </div>

        {/* Right: Detail panel */}
        <div style={{ position: 'sticky', top: 20 }}>
          {selected ? (
            <div style={{
              border: `2px solid ${selected.color}`,
              borderRadius: 10,
              overflow: 'hidden',
              backgroundColor: 'var(--bg-secondary)'
            }}>
              <div style={{ backgroundColor: selected.color, padding: '12px 16px' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'white', fontFamily: 'monospace' }}>
                  &lt;{selected.name}&gt;
                </div>
              </div>
              <div style={{ padding: 16, display: 'grid', gap: 12 }}>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{selected.description}</p>
                <div style={{
                  fontSize: 12, fontFamily: 'monospace',
                  backgroundColor: 'var(--bg-primary)',
                  padding: '6px 10px', borderRadius: 4,
                  color: 'var(--text-secondary)'
                }}>
                  {selected.file}
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button
                    className="primary"
                    style={{ fontSize: 13 }}
                    onClick={() => onNavigate && onNavigate(selected.editTab)}
                  >
                    Edit in {selected.editTab === 'content' ? 'Content Manager' : 'Settings'}
                  </button>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
                    Tell me: "change the <strong>{selected.name}</strong>" to edit this component
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              border: '2px dashed var(--border-color)',
              borderRadius: 10, padding: 24,
              textAlign: 'center', color: 'var(--text-secondary)'
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>👆</div>
              <p style={{ margin: 0, fontSize: 14 }}>Click any component in the blueprint to see its details</p>
            </div>
          )}

          {/* Other pages */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>
              Other Pages & Components
            </div>
            <div style={{ display: 'grid', gap: 4 }}>
              {OTHER_PAGES.map(p => (
                <div
                  key={p.name}
                  onClick={() => setSelected({ ...p, id: p.name, color: '#6b7280', editTab: 'content', zone: 'page', height: 0 })}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    backgroundColor: selected?.name === p.name ? 'var(--accent-color)' : 'var(--bg-primary)',
                    color: selected?.name === p.name ? 'white' : 'inherit',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace' }}>&lt;{p.name}&gt;</div>
                  <div style={{ fontSize: 11, color: selected?.name === p.name ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)', marginTop: 2 }}>
                    {p.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
