import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStaff } from '../hooks/useStaff'

const DEPARTMENTS = [
  { key: 'all', label: 'All Staff' },
  { key: 'leadership', label: 'Leadership' },
  { key: 'editors', label: 'Editors' },
  { key: 'writers', label: 'Writers' },
  { key: 'copy', label: 'Copy & Design' },
  { key: 'marketing', label: 'Marketing' },
]

function getDepartment(roles = []) {
  const r = (roles[0] || '').toLowerCase()
  if (r.includes('editor-in-chief') || r.includes('managing') || r.includes('publishing') || r.includes('multimedia') || r.includes('head of design')) return 'leadership'
  if (r.includes('section editor')) return 'editors'
  if (r.includes('staff writer')) return 'writers'
  if (r.includes('copy editor') || r.includes('design')) return 'copy'
  if (r.includes('marketing') || r.includes('liaison')) return 'marketing'
  return 'writers'
}

function getInitials(name = '') {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

function StaffCard({ member }) {
  const role = member.roles?.[0] || ''
  return (
    <div style={{
      backgroundColor: 'var(--bg-secondary)',
      borderRadius: 12,
      padding: 24,
      border: '1px solid var(--border-color)',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }}>
      {/* Avatar */}
      <div style={{
        width: 80, height: 80, borderRadius: '50%',
        backgroundColor: 'var(--accent-color)',
        margin: '0 auto',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 28, color: 'white', fontWeight: 'bold'
      }}>
        {member.profileImage
          ? <img src={member.profileImage} alt={member.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
          : getInitials(member.name)
        }
      </div>

      <div>
        <h3 style={{ margin: 0, fontSize: 18 }}>{member.name}</h3>
        {member.pronouns && (
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>({member.pronouns})</div>
        )}
      </div>

      <div style={{
        display: 'inline-block', backgroundColor: 'var(--accent-color)',
        color: 'white', padding: '3px 10px', borderRadius: 4,
        fontSize: 12, fontWeight: 'bold', alignSelf: 'center'
      }}>
        {role}
      </div>

      {member.bio && (
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, textAlign: 'left' }}>
          {member.bio}
        </p>
      )}

      {member.email && (
        <a href={`mailto:${member.email}`} className="secondary" style={{ fontSize: 12, alignSelf: 'center' }}>
          Email
        </a>
      )}
    </div>
  )
}

function Staff() {
  const [activeTab, setActiveTab] = useState('all')
  const { staff, loading } = useStaff()

  useEffect(() => {
    document.title = 'Staff — The Headlight'
  }, [])

  const filtered = activeTab === 'all'
    ? staff
    : staff.filter(m => getDepartment(m.roles) === activeTab)

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Meet the Staff</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          The talented team behind The Headlight at Ida B. Wells High School.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {DEPARTMENTS.map(dept => (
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

      {loading && (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
          Loading staff…
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
          No staff in this category.
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24, marginBottom: 48 }}>
          {filtered.map(member => (
            <StaffCard key={member.id} member={member} />
          ))}
        </div>
      )}

      <section style={{
        padding: 32, backgroundColor: 'var(--bg-secondary)',
        borderRadius: 12, border: '1px solid var(--border-color)', textAlign: 'center'
      }}>
        <h2>Join Our Team</h2>
        <p style={{ margin: 0, marginBottom: 24, color: 'var(--text-secondary)' }}>
          Interested in joining The Headlight? We're always looking for passionate writers, photographers, and creators.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/about" className="secondary" style={{ padding: '12px 24px' }}>Learn More</Link>
        </div>
      </section>
    </main>
  )
}

export default Staff
