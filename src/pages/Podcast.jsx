import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'

const fallbackEpisodes = [
  {
    id: 'ep-1',
    title: 'Student Government Elections: What You Need to Know',
    description: 'We sit down with the candidates running for student government positions and discuss their platforms, goals, and vision for the school year.',
    host: '',
    date: '2025-01-15',
    duration: '28:45',
    audioUrl: '',
    transcriptUrl: '',
    platforms: { spotify: '', apple: '', youtube: '' },
    featured: true,
  },
  {
    id: 'ep-2',
    title: 'Mental Health Awareness Week: Resources and Support',
    description: 'A special episode focusing on mental health resources available to students, featuring interviews with counselors and peer support leaders.',
    host: '',
    date: '2025-01-08',
    duration: '22:30',
    audioUrl: '',
    transcriptUrl: '',
    platforms: { spotify: '', apple: '', youtube: '' },
    featured: false,
  },
  {
    id: 'ep-3',
    title: 'Sports Roundup: Winter Season Highlights',
    description: 'Recapping the winter sports season with coaches and athletes, discussing standout performances and upcoming spring sports.',
    host: '',
    date: '2025-01-01',
    duration: '35:15',
    audioUrl: '',
    transcriptUrl: '',
    platforms: { spotify: '', apple: '', youtube: '' },
    featured: false,
  },
]

function isReal(url) {
  return url && !url.includes('example.com') && url !== '#'
}

function EpisodePlayer({ episode }) {
  return (
    <div style={{
      backgroundColor: 'var(--bg-primary)',
      padding: 16,
      borderRadius: 8,
      marginBottom: 20,
      border: '1px solid var(--border-color)',
    }}>
      {isReal(episode.audioUrl) ? (
        <audio controls style={{ width: '100%' }} preload="metadata">
          <source src={episode.audioUrl} type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      ) : (
        <div style={{
          padding: '14px 16px',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: 14,
          borderRadius: 6,
          backgroundColor: 'var(--bg-secondary)',
          border: '1px dashed var(--border-color)',
        }}>
          Audio coming soon — check back or listen on a platform below.
        </div>
      )}
    </div>
  )
}

function PlatformLinks({ platforms, transcriptUrl, size = 'normal' }) {
  const links = [
    { key: 'spotify', label: 'Spotify', icon: '🎵' },
    { key: 'apple', label: 'Apple Podcasts', icon: '🍎' },
    { key: 'youtube', label: 'YouTube', icon: '📺' },
  ].filter(l => isReal(platforms?.[l.key]))

  const transcript = isReal(transcriptUrl)

  if (links.length === 0 && !transcript) return null

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {links.map(l => (
        <a key={l.key} href={platforms[l.key]} target="_blank" rel="noopener noreferrer" className="secondary"
          style={{ fontSize: size === 'small' ? 12 : 14, padding: size === 'small' ? '5px 10px' : undefined }}>
          {l.icon} {l.label}
        </a>
      ))}
      {transcript && (
        <a href={transcriptUrl} target="_blank" rel="noopener noreferrer" className="secondary"
          style={{ fontSize: size === 'small' ? 12 : 14, padding: size === 'small' ? '5px 10px' : undefined }}>
          📄 Transcript
        </a>
      )}
    </div>
  )
}

function Podcast() {
  const [episodes, setEpisodes] = useState(fallbackEpisodes)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'Podcast — The Headlight'
  }, [])

  useEffect(() => {
    if (!db) { setLoading(false); return }
    getDocs(query(collection(db, 'podcast_episodes'), orderBy('date', 'desc')))
      .then(snap => {
        if (!snap.empty) setEpisodes(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const featuredEpisode = episodes.find(ep => ep.featured) || episodes[0]
  const otherEpisodes = episodes.filter(ep => ep.id !== featuredEpisode?.id)

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Podcast</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 0 }}>
          Listen to The Headlight's podcast — interviews, discussions, and in-depth coverage of school and community topics.
        </p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)', padding: 20 }}>Loading episodes…</p>
      ) : (
        <div style={{ display: 'grid', gap: 32 }}>

          {/* Featured Episode */}
          {featuredEpisode && (
            <section style={{
              padding: 32,
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 12,
              border: '2px solid var(--accent-color)',
            }}>
              <div style={{
                display: 'inline-block',
                backgroundColor: 'var(--accent-color)',
                color: 'white',
                padding: '5px 14px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 700,
                marginBottom: 20,
                letterSpacing: '0.05em',
              }}>
                FEATURED EPISODE
              </div>

              <h2 style={{ margin: '0 0 16px', fontSize: 26 }}>{featuredEpisode.title}</h2>

              <p style={{ margin: '0 0 16px', fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {featuredEpisode.description}
              </p>

              <div style={{ display: 'flex', gap: 16, marginBottom: 24, fontSize: 14, color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                {featuredEpisode.host && <span>Host: {featuredEpisode.host}</span>}
                {featuredEpisode.host && <span>•</span>}
                <span>{featuredEpisode.date}</span>
                {featuredEpisode.duration && <><span>•</span><span>{featuredEpisode.duration}</span></>}
              </div>

              <EpisodePlayer episode={featuredEpisode} />
              <PlatformLinks platforms={featuredEpisode.platforms} transcriptUrl={featuredEpisode.transcriptUrl} />
            </section>
          )}

          {/* Other Episodes */}
          {otherEpisodes.length > 0 && (
            <section>
              <h2 style={{ marginBottom: 16 }}>All Episodes</h2>
              <div style={{ display: 'grid', gap: 20 }}>
                {otherEpisodes.map(episode => (
                  <div key={episode.id} style={{
                    padding: 20,
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                  }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>{episode.title}</h3>
                    <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>
                      {episode.description}
                    </p>
                    <div style={{ display: 'flex', gap: 14, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14, flexWrap: 'wrap' }}>
                      {episode.host && <span>Host: {episode.host}</span>}
                      <span>{episode.date}</span>
                      {episode.duration && <span>{episode.duration}</span>}
                    </div>
                    <EpisodePlayer episode={episode} />
                    <PlatformLinks platforms={episode.platforms} transcriptUrl={episode.transcriptUrl} size="small" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Subscribe Section */}
          <section style={{
            padding: 32,
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 12,
            border: '1px solid var(--border-color)',
            textAlign: 'center',
          }}>
            <h2 style={{ margin: '0 0 10px' }}>Subscribe to The Headlight Podcast</h2>
            <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)' }}>
              Never miss an episode. Links will appear here once the podcast is live on each platform.
            </p>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
              In the meantime, reach us at <strong>theheadlight@ibw.pps.net</strong>
            </p>
          </section>
        </div>
      )}
    </main>
  )
}

export default Podcast
