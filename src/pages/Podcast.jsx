import { useState, useEffect } from 'react'

function Podcast() {
  const [episodes, setEpisodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeEpisode, setActiveEpisode] = useState(null)

  useEffect(() => {
    document.title = 'Podcast — The Headlight'
    
    // Mock podcast episodes - replace with real data
    setTimeout(() => {
      setEpisodes([
        {
          id: 1,
          title: "Student Government Elections: What You Need to Know",
          description: "We sit down with the candidates running for student government positions and discuss their platforms, goals, and vision for the school year.",
          host: "Sarah Johnson",
          date: "2024-01-15",
          duration: "28:45",
          audioUrl: "https://example.com/episode1.mp3",
          transcriptUrl: "https://example.com/transcript1.pdf",
          platforms: {
            spotify: "https://open.spotify.com/episode/example1",
            apple: "https://podcasts.apple.com/podcast/example1",
            youtube: "https://youtube.com/watch?v=example1"
          },
          featured: true
        },
        {
          id: 2,
          title: "Mental Health Awareness Week: Resources and Support",
          description: "A special episode focusing on mental health resources available to students, featuring interviews with counselors and peer support leaders.",
          host: "Mike Chen",
          date: "2024-01-08",
          duration: "22:30",
          audioUrl: "https://example.com/episode2.mp3",
          transcriptUrl: "https://example.com/transcript2.pdf",
          platforms: {
            spotify: "https://open.spotify.com/episode/example2",
            apple: "https://podcasts.apple.com/podcast/example2",
            youtube: "https://youtube.com/watch?v=example2"
          },
          featured: false
        },
        {
          id: 3,
          title: "Sports Roundup: Winter Season Highlights",
          description: "Recapping the winter sports season with coaches and athletes, discussing standout performances and upcoming spring sports.",
          host: "Emma Rodriguez",
          date: "2024-01-01",
          duration: "35:15",
          audioUrl: "https://example.com/episode3.mp3",
          transcriptUrl: "https://example.com/transcript3.pdf",
          platforms: {
            spotify: "https://open.spotify.com/episode/example3",
            apple: "https://podcasts.apple.com/podcast/example3",
            youtube: "https://youtube.com/watch?v=example3"
          },
          featured: false
        }
      ])
      setLoading(false)
    }, 500)
  }, [])

  const featuredEpisode = episodes.find(ep => ep.featured)
  const otherEpisodes = episodes.filter(ep => !ep.featured)

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Podcast</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Listen to The Headlight's podcast featuring interviews, discussions, and in-depth coverage of school and community topics.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading podcast episodes...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 32 }}>
          {/* Featured Episode */}
          {featuredEpisode && (
            <section style={{ 
              padding: 32, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 12,
              border: '2px solid var(--accent-color)'
            }}>
              <div style={{ 
                display: 'inline-block', 
                backgroundColor: 'var(--accent-color)', 
                color: 'white', 
                padding: '6px 16px', 
                borderRadius: 6, 
                fontSize: 14, 
                fontWeight: 'bold',
                marginBottom: 20
              }}>
                FEATURED EPISODE
              </div>
              
              <h2 style={{ margin: 0, marginBottom: 16, fontSize: 28 }}>
                {featuredEpisode.title}
              </h2>
              
              <p style={{ margin: 0, marginBottom: 20, fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {featuredEpisode.description}
              </p>
              
              <div style={{ display: 'flex', gap: 20, marginBottom: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
                <span>Host: {featuredEpisode.host}</span>
                <span>•</span>
                <span>{featuredEpisode.date}</span>
                <span>•</span>
                <span>{featuredEpisode.duration}</span>
              </div>
              
              {/* Audio Player */}
              <div style={{ 
                backgroundColor: 'var(--bg-primary)', 
                padding: 20, 
                borderRadius: 8, 
                marginBottom: 20,
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
                  <button 
                    style={{ 
                      width: 48, 
                      height: 48, 
                      borderRadius: '50%', 
                      backgroundColor: 'var(--accent-color)', 
                      color: 'white', 
                      border: 'none',
                      fontSize: 18,
                      cursor: 'pointer'
                    }}
                    onClick={() => setActiveEpisode(activeEpisode === featuredEpisode.id ? null : featuredEpisode.id)}
                  >
                    {activeEpisode === featuredEpisode.id ? '⏸️' : '▶️'}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 4 }}>
                      {featuredEpisode.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {featuredEpisode.host} • {featuredEpisode.duration}
                    </div>
                  </div>
                </div>
                <div style={{ 
                  width: '100%', 
                  height: 4, 
                  backgroundColor: 'var(--border-color)', 
                  borderRadius: 2,
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    width: '30%', 
                    height: '100%', 
                    backgroundColor: 'var(--accent-color)',
                    borderRadius: 2
                  }}></div>
                </div>
              </div>
              
              {/* Platform Links */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a href={featuredEpisode.platforms.spotify} target="_blank" rel="noopener noreferrer" className="secondary">
                  🎵 Spotify
                </a>
                <a href={featuredEpisode.platforms.apple} target="_blank" rel="noopener noreferrer" className="secondary">
                  🍎 Apple Podcasts
                </a>
                <a href={featuredEpisode.platforms.youtube} target="_blank" rel="noopener noreferrer" className="secondary">
                  📺 YouTube
                </a>
                <a href={featuredEpisode.transcriptUrl} target="_blank" rel="noopener noreferrer" className="secondary">
                  📄 Transcript
                </a>
              </div>
            </section>
          )}

          {/* All Episodes */}
          <section>
            <h2>All Episodes</h2>
            <div style={{ display: 'grid', gap: 20 }}>
              {otherEpisodes.map(episode => (
                <div key={episode.id} style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'auto 1fr auto', 
                  gap: 20, 
                  alignItems: 'center',
                  padding: 20,
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 8,
                  border: '1px solid var(--border-color)'
                }}>
                  {/* Play Button */}
                  <button 
                    style={{ 
                      width: 40, 
                      height: 40, 
                      borderRadius: '50%', 
                      backgroundColor: 'var(--accent-color)', 
                      color: 'white', 
                      border: 'none',
                      fontSize: 16,
                      cursor: 'pointer'
                    }}
                    onClick={() => setActiveEpisode(activeEpisode === episode.id ? null : episode.id)}
                  >
                    {activeEpisode === episode.id ? '⏸️' : '▶️'}
                  </button>
                  
                  {/* Episode Info */}
                  <div>
                    <h3 style={{ margin: 0, marginBottom: 8, fontSize: 18 }}>
                      {episode.title}
                    </h3>
                    <p style={{ margin: 0, marginBottom: 8, color: 'var(--text-secondary)', fontSize: 14 }}>
                      {episode.description}
                    </p>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
                      <span>Host: {episode.host}</span>
                      <span>•</span>
                      <span>{episode.date}</span>
                      <span>•</span>
                      <span>{episode.duration}</span>
                    </div>
                  </div>
                  
                  {/* Platform Links */}
                  <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                    <a href={episode.platforms.spotify} target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 12 }}>
                      Spotify
                    </a>
                    <a href={episode.platforms.apple} target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 12 }}>
                      Apple
                    </a>
                    <a href={episode.platforms.youtube} target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 12 }}>
                      YouTube
                    </a>
                    <a href={episode.transcriptUrl} target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 12 }}>
                      Transcript
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Subscribe Section */}
          <section style={{ 
            padding: 32, 
            backgroundColor: 'var(--bg-secondary)', 
            borderRadius: 12,
            border: '1px solid var(--border-color)',
            textAlign: 'center'
          }}>
            <h2>Subscribe to The Headlight Podcast</h2>
            <p style={{ margin: 0, marginBottom: 24, color: 'var(--text-secondary)' }}>
              Never miss an episode! Subscribe on your favorite podcast platform.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="#" className="primary" style={{ padding: '12px 24px' }}>
                🎵 Spotify
              </a>
              <a href="#" className="primary" style={{ padding: '12px 24px' }}>
                🍎 Apple Podcasts
              </a>
              <a href="#" className="primary" style={{ padding: '12px 24px' }}>
                📺 YouTube
              </a>
              <a href="#" className="primary" style={{ padding: '12px 24px' }}>
                📻 Google Podcasts
              </a>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default Podcast
