import { useState } from 'react'
import { useStaff } from '../hooks/useStaff'

function StaffManager() {
  const { staff, loading, createStaffMember, updateStaffMember, removeStaffMember, addRoleToStaff, removeRoleFromStaff, availableRoles } = useStaff()
  const [newMember, setNewMember] = useState({ name: '', email: '', roles: [], bio: '', grade: '' })
  const [saving, setSaving] = useState(false)
  const [expandedMemberId, setExpandedMemberId] = useState(null)
  const [editingMemberId, setEditingMemberId] = useState(null)
  const [editDraft, setEditDraft] = useState({})

  async function handleAddMember(e) {
    e.preventDefault()
    if (!newMember.name.trim()) return

    setSaving(true)
    try {
      await createStaffMember({
        name: newMember.name,
        email: newMember.email,
        roles: newMember.roles,
        bio: newMember.bio,
        grade: newMember.grade,
      })
      setNewMember({ name: '', email: '', roles: [], bio: '', grade: '' })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleRole(memberId, role) {
    const member = staff.find(s => s.id === memberId)
    if (member && member.roles && member.roles.includes(role)) {
      await removeRoleFromStaff(memberId, role)
    } else {
      await addRoleToStaff(memberId, role)
    }
  }

  function getRoleColor(role) {
    const colors = {
      'Writer': '#3b82f6',
      'Editor': '#ef4444',
      'Copy Editor': '#f59e0b',
      'Artist': '#8b5cf6',
      'Photographer': '#ec4899',
      'Video Producer': '#06b6d4',
      'Social Media': '#14b8a6',
      'Section Leader': '#10b981',
    }
    return colors[role] || '#6b7280'
  }

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>Loading staff...</div>
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Add New Staff Member */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
        <h3>Add Staff Member</h3>
        <form onSubmit={handleAddMember} style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Name *</label>
              <input
                placeholder="Full name"
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Email</label>
              <input
                type="email"
                placeholder="email@school.edu"
                value={newMember.email}
                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Grade/Class</label>
              <input
                placeholder="e.g., Junior, Senior"
                value={newMember.grade}
                onChange={(e) => setNewMember({ ...newMember, grade: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Bio</label>
            <textarea
              placeholder="Brief bio or interests..."
              value={newMember.bio}
              onChange={(e) => setNewMember({ ...newMember, bio: e.target.value })}
              style={{ width: '100%', minHeight: 60, padding: 8, borderRadius: 4, border: '1px solid var(--border-color)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>Initial Roles</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
              {availableRoles.map((role) => (
                <label
                  key={role}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: 4,
                    cursor: 'pointer',
                    backgroundColor: newMember.roles.includes(role) ? 'var(--bg-secondary)' : 'transparent'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={newMember.roles.includes(role)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewMember({ ...newMember, roles: [...newMember.roles, role] })
                      } else {
                        setNewMember({ ...newMember, roles: newMember.roles.filter(r => r !== role) })
                      }
                    }}
                  />
                  <span style={{ fontSize: '0.9em' }}>{role}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" disabled={saving} className="primary">
            {saving ? 'Adding...' : 'Add Staff Member'}
          </button>
        </form>
      </div>

      {/* Staff List */}
      <div>
        <h3>Staff Directory ({staff.length})</h3>
        {staff.length === 0 ? (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 8 }}>
            No staff members yet. Add one above!
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {staff.map((member) => (
              <div
                key={member.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  padding: 16,
                  backgroundColor: expandedMemberId === member.id ? 'var(--bg-secondary)' : 'transparent',
                  transition: 'background-color 0.2s'
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    cursor: 'pointer'
                  }}
                  onClick={() => setExpandedMemberId(expandedMemberId === member.id ? null : member.id)}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '1.1em', fontWeight: 'bold' }}>
                      {member.name}
                      {member.grade && <span style={{ fontSize: '0.85em', color: 'var(--text-secondary)', marginLeft: 8 }}>({member.grade})</span>}
                    </div>
                    {member.email && (
                      <div style={{ fontSize: '0.9em', color: 'var(--text-secondary)' }}>
                        {member.email}
                      </div>
                    )}
                    {/* Quick Role Display */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      {member.roles && member.roles.length > 0 ? (
                        member.roles.map((role) => (
                          <span
                            key={role}
                            style={{
                              backgroundColor: getRoleColor(role),
                              color: 'white',
                              padding: '4px 10px',
                              borderRadius: 4,
                              fontSize: '0.8em',
                              fontWeight: 'bold'
                            }}
                          >
                            {role}
                          </span>
                        ))
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>No roles assigned</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setExpandedMemberId(null)
                      removeStaffMember(member.id)
                    }}
                    className="danger"
                    style={{ fontSize: '0.85em', padding: '4px 8px' }}
                  >
                    Delete
                  </button>
                </div>

                {/* Expanded Details */}
                {expandedMemberId === member.id && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-color)', display: 'grid', gap: 12 }}>
                    {member.bio && (
                      <div>
                        <strong>Bio:</strong>
                        <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>{member.bio}</p>
                      </div>
                    )}

                    {/* Edit Name/Email */}
                    {editingMemberId === member.id ? (
                      <div style={{ display: 'grid', gap: 8 }}>
                        <input
                          placeholder="Name"
                          value={editDraft.name ?? member.name}
                          onChange={(e) => setEditDraft(d => ({ ...d, name: e.target.value }))}
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          value={editDraft.email ?? member.email ?? ''}
                          onChange={(e) => setEditDraft(d => ({ ...d, email: e.target.value }))}
                        />
                        <textarea
                          placeholder="Bio"
                          value={editDraft.bio ?? member.bio ?? ''}
                          onChange={(e) => setEditDraft(d => ({ ...d, bio: e.target.value }))}
                          style={{ width: '100%', minHeight: 60, padding: 8, borderRadius: 4, border: '1px solid var(--border-color)' }}
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={async () => {
                              if (Object.keys(editDraft).length > 0) {
                                await updateStaffMember(member.id, editDraft)
                              }
                              setEditingMemberId(null)
                              setEditDraft({})
                            }}
                            className="secondary"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => { setEditingMemberId(null); setEditDraft({}) }}
                            className="secondary"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingMemberId(member.id); setEditDraft({}) }}
                        className="secondary"
                      >
                        Edit Details
                      </button>
                    )}

                    {/* Role Management */}
                    <div>
                      <strong style={{ display: 'block', marginBottom: 8 }}>Manage Roles:</strong>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                        {availableRoles.map((role) => {
                          const hasRole = member.roles && member.roles.includes(role)
                          return (
                            <button
                              key={role}
                              onClick={() => handleToggleRole(member.id, role)}
                              style={{
                                padding: '8px 12px',
                                borderRadius: 4,
                                border: '2px solid',
                                borderColor: hasRole ? getRoleColor(role) : 'var(--border-color)',
                                backgroundColor: hasRole ? getRoleColor(role) : 'transparent',
                                color: hasRole ? 'white' : 'var(--text-color)',
                                cursor: 'pointer',
                                fontWeight: hasRole ? 'bold' : 'normal',
                                fontSize: '0.9em',
                                transition: 'all 0.2s'
                              }}
                            >
                              {hasRole ? '✓ ' : '+ '}{role}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default StaffManager
