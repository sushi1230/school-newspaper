import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const writingPieces = [
  {
    id: 'w-1',
    title: 'The Weight of Hallways',
    author: 'Mia Castellano',
    type: 'Poetry',
    date: '2025-01-28',
    excerpt: 'Between the lockers and the morning bell,\nthe hallway swallows every whispered word…',
    body: `Between the lockers and the morning bell,
the hallway swallows every whispered word.
We move in currents, elbows grazing elbows,
a tide of backpacks, earbuds, half-finished dreams.

Someone laughs — it echoes off the tile,
bounces past the bulletin board and fades.
I wonder if the building holds these sounds,
if concrete keeps a memory of sound.

The weight of hallways is not stone or steel.
It's every conversation left unfinished,
every glance that meant more than it showed,
every footstep carrying someone's whole world.`
  },
  {
    id: 'w-2',
    title: 'First Light',
    author: 'Jordan Reyes',
    type: 'Short Story',
    date: '2025-01-22',
    excerpt: 'The lab was empty at 5 AM, but the centrifuge was still spinning. Nobody had signed up for that run…',
    body: `The lab was empty at 5 AM, but the centrifuge was still spinning. Nobody had signed up for that run. Maya set down her coffee and watched the glass vials blur in the rotor, catching the fluorescent light in short green flashes.

She checked the log. No entry. No teacher, no partner, no note.

The machine had been running for six hours.

Maya pulled up a stool and waited. Outside, the parking lot was gray and flat, the first buses still an hour away. She thought about leaving — about pretending she hadn't seen it. But the centrifuge kept turning, and something in her wouldn't let her look away.

At 5:47, the rotor slowed. The vials stopped. And taped to the machine's lid, in handwriting she almost recognized, was a single index card: LOOK AT TUBE 3.`
  },
  {
    id: 'w-3',
    title: 'Apology in B Minor',
    author: 'Aisha Okafor',
    type: 'Poetry',
    date: '2025-01-15',
    excerpt: 'I wrote this in the key I use\nwhen words don\'t fit the shape of sorry…',
    body: `I wrote this in the key I use
when words don't fit the shape of sorry —
the one that lives between the notes,
the silence after the last chord fades.

B minor is the key of unfinished things:
the letter drafted, then deleted.
The phone picked up, then set back down.
The mouth that opens, says nothing, closes.

If you could hear the color of regret,
it would sound like this — not loud,
not dramatic, just a single string
vibrating in a room where no one's listening.

I'm not asking you to forgive the song.
I'm just asking you to hear it.`
  },
  {
    id: 'w-4',
    title: 'What the Cafeteria Knows',
    author: 'Eli Nakamura',
    type: 'Essay',
    date: '2025-01-10',
    excerpt: 'There is an unspoken geography to where people sit. It\'s not random. It never was…',
    body: `There is an unspoken geography to where people sit. It's not random. It never was.

The cafeteria is a map. Every table is a country, and the borders shift by semester, by mood, by who got into a fight over the weekend. But the core territories — they stay.

I've been eating lunch here for three years, and I've watched the layout change like a living thing. New students get absorbed. Old cliques dissolve. Someone switches tables one day and everyone pretends it was planned.

What the cafeteria knows — and what we pretend it doesn't — is that every choice of where to sit is also a choice about who you are. Or who you want to be. Or who you're brave enough to sit next to.

Next time you walk in, don't look for your friends first. Look at the layout. You're reading a story.`
  }
]

const comicStrips = [
  {
    id: 'c-1',
    title: 'The Homework Dimension',
    author: 'Sage Whitfield',
    date: '2025-01-30',
    panels: 6,
    description: 'When a student\'s backpack opens a portal to a world made entirely of unfinished homework, survival depends on creativity — and a really good eraser.',
    tags: ['Comedy', 'Sci-Fi']
  },
  {
    id: 'c-2',
    title: 'Vending Machine Hero',
    author: 'Koda Martinez',
    date: '2025-01-24',
    panels: 4,
    description: 'The school vending machine gains sentience. It has opinions about nutrition. And it\'s not happy about the chips.',
    tags: ['Comedy', 'Absurdist']
  },
  {
    id: 'c-3',
    title: 'Lab Partners',
    author: 'Sage Whitfield & Riley Chen',
    date: '2025-01-17',
    panels: 8,
    description: 'Two wildly incompatible students are forced together for a semester-long chemistry project. Explosions ensue — both literal and figurative.',
    tags: ['Slice of Life', 'Romance']
  },
  {
    id: 'c-4',
    title: 'The Lost & Found Chronicles',
    author: 'Priya Anand',
    date: '2025-01-08',
    panels: 5,
    description: 'Episode 3: A mysterious jacket keeps reappearing. Nobody claims it. But it\'s been in three different classrooms this week.',
    tags: ['Mystery', 'Comedy']
  }
]

const panelColors = [
  ['#fef3c7', '#dbeafe', '#d1fae5', '#ede9fe', '#fce7f3', '#e0e7ff'],
  ['#dbeafe', '#fce7f3', '#d1fae5', '#fef3c7'],
  ['#ede9fe', '#dbeafe', '#fce7f3', '#d1fae5', '#fef3c7', '#e0e7ff', '#fce7f3', '#dbeafe'],
  ['#d1fae5', '#fef3c7', '#e0e7ff', '#fce7f3', '#ede9fe']
]

function StudentArt() {
  const [activeTab, setActiveTab] = useState('writing')
  const [typeFilter, setTypeFilter] = useState('All')
  const [selectedPiece, setSelectedPiece] = useState(null)

  useEffect(() => {
    document.title = 'Student Art — The Headlight'
  }, [])

  if (selectedPiece) {
    return (
      <main className="main-content">
        <div style={{ maxWidth: 760, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)' }}>
          <button className="secondary" style={{ fontSize: 13, marginBottom: 'var(--space-md)' }} onClick={() => setSelectedPiece(null)}>
            ← Back
          </button>
          <span style={{
            display: 'inline-block',
            backgroundColor: 'var(--accent-color)',
            color: 'white',
            padding: '3px 10px',
            borderRadius: 4,
            fontSize: 12,
            fontWeight: 'bold',
            marginBottom: 12
          }}>
            {selectedPiece.type}
          </span>
          <h1 style={{ marginBottom: 8 }}>{selectedPiece.title}</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
            By {selectedPiece.author} • {selectedPiece.date}
          </p>
          <div style={{
            lineHeight: 1.9,
            color: 'var(--text-primary)',
            fontSize: 17,
            whiteSpace: 'pre-line'
          }}>
            {selectedPiece.body}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="main-content">
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)' }}>
        <h1 style={{ marginBottom: 8 }}>Student Art</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
          Poetry, stories, essays, and original comic strips by The Headlight's creative community.
        </p>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 'var(--space-lg)', flexWrap: 'wrap' }}>
          <button
            className={activeTab === 'writing' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('writing')}
          >
            ✍️ Writing
          </button>
          <button
            className={activeTab === 'comics' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('comics')}
          >
            🎨 Comic Strips
          </button>
        </div>

        {/* Writing tab */}
        {activeTab === 'writing' && (
          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            {/* Type filter pills */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['All', 'Poetry', 'Short Story', 'Essay'].map(type => (
                <button key={type} onClick={() => setTypeFilter(type)} style={{
                  padding: '4px 12px',
                  borderRadius: 20,
                  border: `1px solid ${typeFilter === type ? 'var(--accent-color)' : 'var(--border-color)'}`,
                  backgroundColor: typeFilter === type ? 'var(--accent-color)' : 'var(--bg-secondary)',
                  color: typeFilter === type ? 'white' : 'var(--text-secondary)',
                  fontSize: 13,
                  cursor: 'pointer'
                }}>
                  {type}
                </button>
              ))}
            </div>

            {writingPieces.filter(p => typeFilter === 'All' || p.type === typeFilter).map(piece => (
              <div
                key={piece.id}
                onClick={() => setSelectedPiece(piece)}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--bg-secondary)',
                  cursor: 'pointer',
                  transition: 'box-shadow 0.2s ease, transform 0.2s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0 }}>{piece.title}</h3>
                      <span style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        backgroundColor: 'var(--accent-color)',
                        color: 'white',
                        borderRadius: 4,
                        fontWeight: 'bold'
                      }}>
                        {piece.type}
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
                      By {piece.author} • {piece.date}
                    </p>
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--accent-color)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    Read Full →
                  </span>
                </div>
                <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-line', fontSize: 14 }}>
                  {piece.excerpt}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Comics tab */}
        {activeTab === 'comics' && (
          <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
            {comicStrips.map((strip, stripIndex) => (
              <div
                key={strip.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  overflow: 'hidden',
                  backgroundColor: 'var(--bg-secondary)'
                }}
              >
                {/* Strip header */}
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <h3 style={{ margin: 0, marginBottom: 4 }}>{strip.title}</h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
                      By {strip.author} • {strip.date}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {strip.tags.map(tag => (
                      <span key={tag} style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        border: '1px solid var(--border-color)',
                        borderRadius: 12,
                        color: 'var(--text-secondary)'
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <p style={{ margin: 0, padding: '12px 20px', color: 'var(--text-secondary)', fontSize: 14, borderBottom: '1px solid var(--border-color)' }}>
                  {strip.description}
                </p>

                {/* Comic panels grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: strip.panels <= 4 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
                  gap: 3,
                  padding: 3,
                  backgroundColor: 'var(--border-color)'
                }}>
                  {Array.from({ length: strip.panels }, (_, i) => (
                    <div
                      key={i}
                      style={{
                        aspectRatio: i === 0 && strip.panels > 4 ? '2 / 1' : '4 / 3',
                        gridColumn: i === 0 && strip.panels > 4 ? 'span 2' : undefined,
                        backgroundColor: panelColors[stripIndex][i % panelColors[stripIndex].length],
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        position: 'relative'
                      }}
                    >
                      {/* Speech bubble placeholder */}
                      {i < 2 && (
                        <div style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          backgroundColor: 'white',
                          border: '2px solid #1a1a1a',
                          borderRadius: 14,
                          padding: '4px 10px',
                          fontSize: 11,
                          fontWeight: 600,
                          maxWidth: '60%',
                          textAlign: 'center',
                          color: '#1a1a1a'
                        }}>
                          {i === 0 ? '…' : '!'}
                        </div>
                      )}
                      {/* Panel number */}
                      <span style={{
                        position: 'absolute',
                        bottom: 4,
                        left: 6,
                        fontSize: 10,
                        color: 'rgba(0,0,0,0.35)',
                        fontWeight: 600
                      }}>
                        Panel {i + 1}
                      </span>
                      {/* Placeholder figure */}
                      <svg width="28" height="44" viewBox="0 0 28 44" fill="none" style={{ opacity: 0.3 }}>
                        <circle cx="14" cy="6" r="5" fill="#1a1a1a" />
                        <line x1="14" y1="11" x2="14" y2="30" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
                        <line x1="14" y1="18" x2="6" y2="24" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="14" y1="18" x2="22" y2="24" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="14" y1="30" x2="8" y2="43" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="14" y1="30" x2="20" y2="43" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default StudentArt
