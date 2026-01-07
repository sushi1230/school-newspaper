import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function Staff() {
  const [activeTab, setActiveTab] = useState('all')
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'Staff — The Headlight'
    
    setTimeout(() => {
      setStaff([
        {
          id: 1,
          name: "Sarah Johnson",
          role: "Editor-in-Chief",
          department: "editors",
          bio: "Senior journalism student passionate about investigative reporting and community storytelling.",
          photo: "/staff/sarah-johnson.jpg",
          favoriteQuote: "Journalism is the first draft of history.",
          email: "sarah.johnson@school.edu",
          social: "@sarahwrites"
        },
        {
          id: 2,
          name: "Mike Chen",
          role: "Managing Editor",
          department: "editors",
          bio: "Dedicated to ensuring quality journalism and mentoring new writers.",
          photo: "/staff/mike-chen.jpg",
          favoriteQuote: "The truth will set you free.",
          email: "mike.chen@school.edu",
          social: "@mikechennews"
        },
        {
          id: 3,
          name: "Emma Rodriguez",
          role: "Sports Editor",
          department: "editors",
          bio: "Former athlete turned sports journalist covering all school athletics.",
          photo: "/staff/emma-rodriguez.jpg",
          favoriteQuote: "Sports bring communities together.",
          email: "emma.rodriguez@school.edu",
          social: "@emmasports"
        },
        {
          id: 4,
          name: "David Kim",
          role: "Features Writer",
          department: "writers",
          bio: "Specializes in human-interest stories and long-form journalism.",
          photo: "/staff/david-kim.jpg",
          favoriteQuote: "Every person has a story worth telling.",
          email: "david.kim@school.edu",
          social: "@davidfeatures"
        },
        {
          id: 5,
          name: "Maria Santos",
          role: "News Reporter",
          department: "writers",
          bio: "Breaking news specialist with a focus on campus and community events.",
          photo: "/staff/maria-santos.jpg",
          favoriteQuote: "News is what somebody somewhere wants to suppress.",
          email: "maria.santos@school.edu",
          social: "@mariasnews"
        },
        {
          id: 6,
          name: "Alex Thompson",
          role: "Photographer",
          department: "designers",
          bio: "Visual storyteller capturing the moments that matter most.",
          photo: "/staff/alex-thompson.jpg",
          favoriteQuote: "A picture is worth a thousand words.",
          email: "alex.thompson@school.edu",
          social: "@alexphotos"
        },
        {
          id: 7,
          name: "Jordan Lee",
          role: "GNN Producer",
          department: "gnn",
          bio: "Video production specialist and host of The Headlight's video news network.",
          photo: "/staff/jordan-lee.jpg",
          favoriteQuote: "Video journalism brings stories to life.",
          email: "jordan.lee@school.edu",
          social: "@jordanvideo"
        },
        {
          id: 8,
          name: "Taylor Williams",
          role: "GNN Camera Operator",
          department: "gnn",
          bio: "Technical expert behind the camera, ensuring high-quality video production.",
          photo: "/staff/taylor-williams.jpg",
          favoriteQuote: "The best stories are told through great visuals.",
          email: "taylor.williams@school.edu",
          social: "@taylorcamera"
        }
      ])
      setLoading(false)
    }, 500)
  }, [])

  const departments = [
    { key: 'all', label: 'All Staff' },
    { key: 'editors', label: 'Editors' },
    { key: 'writers', label: 'Writers' },
    { key: 'designers', label: 'Designers' },
    { key: 'gnn', label: 'GNN Team' }
  ]

  const filteredStaff = activeTab === 'all' 
    ? staff 
    : staff.filter(member => member.department === activeTab)

  const editors = staff.filter(member => member.department === 'editors')
  const writers = staff.filter(member => member.department === 'writers')
  const designers = staff.filter(member => member.department === 'designers')
  const gnnTeam = staff.filter(member => member.department === 'gnn')

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Staff Page</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Meet the talented team behind The Headlight student newspaper.
        </p>
        
        {/* Department Filter */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {departments.map(dept => (
            <button
              key={dept.key}
              className={activeTab === dept.key ? 'primary' : 'secondary'}
              onClick={() => setActiveTab(dept.key)}
              style={{ fontSize: 14, padding: '8px 16px' }}
            >
              {dept.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading staff information...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 32 }}>
          {/* Staff Grid */}
          <section>
            <h2>{departments.find(d => d.key === activeTab)?.label}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
              {filteredStaff.map(member => (
                <div key={member.id} style={{ 
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 12,
                  padding: 24,
                  border: '1px solid var(--border-color)',
                  textAlign: 'center'
                }}>
                  <div style={{ 
                    width: 120, 
                    height: 120, 
                    borderRadius: '50%', 
                    backgroundColor: 'var(--border-color)', 
                    margin: '0 auto 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 48,
                    color: 'var(--text-secondary)'
                  }}>
                    👤
                  </div>
                  <h3 style={{ margin: 0, marginBottom: 8, fontSize: 20 }}>
                    {member.name}
                  </h3>
                  <div style={{ 
                    display: 'inline-block', 
                    backgroundColor: 'var(--accent-color)', 
                    color: 'white', 
                    padding: '4px 12px', 
                    borderRadius: 4, 
                    fontSize: 12, 
                    fontWeight: 'bold',
                    marginBottom: 12
                  }}>
                    {member.role}
                  </div>
                  <p style={{ margin: 0, marginBottom: 16, color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>
                    {member.bio}
                  </p>
                  <blockquote style={{ 
                    margin: 0, 
                    marginBottom: 16, 
                    fontStyle: 'italic', 
                    fontSize: 14, 
                    color: 'var(--text-secondary)',
                    borderLeft: '3px solid var(--accent-color)',
                    paddingLeft: 12
                  }}>
                    "{member.favoriteQuote}"
                  </blockquote>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                    <a href={`mailto:${member.email}`} className="secondary" style={{ fontSize: 12 }}>
                      📧 Email
                    </a>
                    <a href={`https://twitter.com/${member.social}`} target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 12 }}>
                      🐦 Twitter
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* GNN Subsection */}
          <section style={{ 
            padding: 32, 
            backgroundColor: 'var(--bg-secondary)', 
            borderRadius: 12,
            border: '2px solid var(--accent-color)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 16, 
              marginBottom: 24 
            }}>
              <div style={{ fontSize: 48 }}>📺</div>
              <div>
                <h2 style={{ margin: 0, marginBottom: 8 }}>GNN - The Headlight Video Network</h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Our video production team bringing stories to life through multimedia journalism.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20, marginBottom: 24 }}>
              {gnnTeam.map(member => (
                <div key={member.id} style={{ 
                  backgroundColor: 'var(--bg-primary)', 
                  padding: 16, 
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🎥</div>
                  <h4 style={{ margin: 0, marginBottom: 4 }}>{member.name}</h4>
                  <div style={{ fontSize: 12, color: 'var(--accent-color)', fontWeight: 'bold', marginBottom: 8 }}>
                    {member.role}
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
                    {member.bio}
                  </p>
                </div>
              ))}
            </div>

            {/* GNN Content Showcase */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              <div style={{ 
                backgroundColor: 'var(--bg-primary)', 
                padding: 20, 
                borderRadius: 8,
                border: '1px solid var(--border-color)'
              }}>
                <h4 style={{ margin: 0, marginBottom: 12 }}>Latest Video Reports</h4>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ 
                    aspectRatio: '16/9', 
                    backgroundColor: 'var(--border-color)', 
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-secondary)'
                  }}>
                    Video Player
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 'bold' }}>
                    Student Government Elections Coverage
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    Behind-the-scenes look at the election process
                  </div>
                </div>
              </div>

              <div style={{ 
                backgroundColor: 'var(--bg-primary)', 
                padding: 20, 
                borderRadius: 8,
                border: '1px solid var(--border-color)'
              }}>
                <h4 style={{ margin: 0, marginBottom: 12 }}>Behind the Scenes</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{ 
                      aspectRatio: '1', 
                      backgroundColor: 'var(--border-color)', 
                      borderRadius: 4,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      color: 'var(--text-secondary)'
                    }}>
                      Photo {i}
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
                  Meet the GNN production team in action
                </div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section style={{ 
            padding: 32, 
            backgroundColor: 'var(--bg-secondary)', 
            borderRadius: 12,
            border: '1px solid var(--border-color)',
            textAlign: 'center'
          }}>
            <h2>Join Our Team</h2>
            <p style={{ margin: 0, marginBottom: 24, color: 'var(--text-secondary)' }}>
              Interested in joining The Headlight staff? We're always looking for passionate writers, photographers, and multimedia creators.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="mailto:editor@theheadlight.edu" className="primary" style={{ padding: '12px 24px' }}>
                📧 Contact Editor
              </a>
              <a href="/about" className="secondary" style={{ padding: '12px 24px' }}>
                📋 Learn More
              </a>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default Staff
