function SitePreview({ settings }) {
  const { announcement, tagline, accentColor, showTicker, heroStyle } = settings

  return (
    <div style={{
      border: '2px solid var(--border-color)',
      borderRadius: 8,
      overflow: 'hidden',
      fontSize: 11,
      backgroundColor: '#fff',
      userSelect: 'none',
      pointerEvents: 'none',
    }}>
      {/* Preview label */}
      <div style={{ padding: '4px 10px', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Live Preview
      </div>

      {/* Announcement banner */}
      {announcement && (
        <div style={{ backgroundColor: accentColor || 'var(--accent-color)', color: 'white', padding: '5px 12px', fontSize: 11, textAlign: 'center', fontWeight: 600 }}>
          {announcement}
        </div>
      )}

      {/* Ticker strip */}
      {showTicker && (
        <div style={{ backgroundColor: '#1a3a1a', color: 'rgba(255,255,255,0.8)', padding: '4px 12px', fontSize: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ backgroundColor: accentColor || '#2c7a3a', padding: '1px 6px', borderRadius: 2, fontWeight: 700, fontSize: 9, textTransform: 'uppercase' }}>LATEST</span>
          <span>Headline scrolls here…</span>
        </div>
      )}

      {/* Header mock */}
      <div style={{ padding: '10px 14px', borderBottom: '2px solid ' + (accentColor || '#2c7a3a'), display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 14, color: '#1a1a1a' }}>THE HEADLIGHT</div>
          {tagline && <div style={{ fontSize: 9, color: '#666', marginTop: 1 }}>{tagline}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['News', 'Features', 'Sports', 'Arts'].map(n => (
            <span key={n} style={{ fontSize: 9, color: '#444', fontWeight: 600 }}>{n}</span>
          ))}
        </div>
      </div>

      {/* Hero mock */}
      <div style={{
        height: heroStyle === 'tall' ? 80 : 55,
        backgroundColor: accentColor ? accentColor + '22' : '#e8f5e9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 14px',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 3, color: '#1a1a1a' }}>Featured Article Title</div>
          <div style={{ fontSize: 9, color: '#555' }}>Excerpt preview text goes here…</div>
        </div>
      </div>

      {/* Article grid mock */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, padding: 10 }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ backgroundColor: '#f5f5f5', borderRadius: 4, padding: 8 }}>
            <div style={{ height: 28, backgroundColor: '#ddd', borderRadius: 3, marginBottom: 5 }} />
            <div style={{ height: 7, backgroundColor: '#ccc', borderRadius: 2, marginBottom: 3 }} />
            <div style={{ height: 7, backgroundColor: '#ccc', borderRadius: 2, width: '75%' }} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default SitePreview
