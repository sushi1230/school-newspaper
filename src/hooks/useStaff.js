import { useState, useEffect } from 'react'
import { db } from '../firebase'

const STAFF_COLLECTION = 'staff'

const FALLBACK_STAFF = [
  { id: 'f-1',  name: 'Lauren Devlin',        pronouns: 'she/her',   roles: ['Editor-in-Chief'],    bio: '', email: '', grade: '' },
  { id: 'f-2',  name: 'Eloise Blaine',         pronouns: 'she/her',   roles: ['Managing Editor'],    bio: '', email: '', grade: '' },
  { id: 'f-3',  name: 'Malia Malempati',       pronouns: 'she/her',   roles: ['Publishing Editor'],  bio: '', email: '', grade: '' },
  { id: 'f-4',  name: 'JJ Reynolds',           pronouns: 'he/him',    roles: ['Multimedia Editor'],  bio: '', email: '', grade: '' },
  { id: 'f-5',  name: 'Ava Thompson',          pronouns: 'she/her',   roles: ['Head of Design'],     bio: '', email: '', grade: '' },
  { id: 'f-6',  name: 'Tobias Ginsberg',       pronouns: 'he/him',    roles: ['Section Editor'],     bio: '', email: '', grade: '' },
  { id: 'f-7',  name: 'Naima Jaitla',          pronouns: 'she/her',   roles: ['Section Editor'],     bio: '', email: '', grade: '' },
  { id: 'f-8',  name: 'Neea Mende',            pronouns: 'she/her',   roles: ['Section Editor'],     bio: '', email: '', grade: '' },
  { id: 'f-9',  name: 'Maggie Pearson',        pronouns: 'she/her',   roles: ['Section Editor'],     bio: '', email: '', grade: '' },
  { id: 'f-10', name: 'Shara Coltoff',         pronouns: 'she/her',   roles: ['Section Editor'],     bio: '', email: '', grade: '' },
  { id: 'f-11', name: 'Malija Stone',          pronouns: 'any/all',   roles: ['Section Editor'],     bio: '', email: '', grade: '' },
  { id: 'f-12', name: 'Witnee Fagan',          pronouns: 'she/her',   roles: ['Liaison'],            bio: '', email: '', grade: '' },
  { id: 'f-13', name: 'Josephine Varon',       pronouns: 'she/her',   roles: ['Copy Editor'],        bio: '', email: '', grade: '' },
  { id: 'f-14', name: 'Jonas Olson',           pronouns: 'he/him',    roles: ['Copy Editor'],        bio: '', email: '', grade: '' },
  { id: 'f-15', name: 'Vince Pascual',         pronouns: 'he/him',    roles: ['Copy Editor'],        bio: '', email: '', grade: '' },
  { id: 'f-16', name: 'Taylor Howard',         pronouns: 'she/her',   roles: ['Marketing Officer'],  bio: '', email: '', grade: '' },
  { id: 'f-17', name: 'Shayla Reuther',        pronouns: 'she/her',   roles: ['Marketing Officer'],  bio: '', email: '', grade: '' },
  { id: 'f-18', name: 'Naya Delobel Audras',   pronouns: '',          roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-19', name: 'Joaquina Tizado',       pronouns: 'she/her',   roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-20', name: 'Moe Sims',              pronouns: 'they/them', roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-21', name: 'Spencer Maudlin',       pronouns: 'he/him',    roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-22', name: 'Elise Korb',            pronouns: 'she/her',   roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-23', name: 'Savannah Hays',         pronouns: 'she/her',   roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-24', name: 'Giuseppe Lipari',       pronouns: 'he/him',    roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-25', name: 'Marley Lelinski',       pronouns: 'she/her',   roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
  { id: 'f-26', name: 'Adelaide Carlson',      pronouns: 'she/her',   roles: ['Staff Writer'],        bio: '', email: '', grade: '' },
]

const AVAILABLE_ROLES = [
  'Writer', 'Editor', 'Copy Editor', 'Artist',
  'Photographer', 'Video Producer', 'Social Media', 'Section Leader',
]

function toStaff(row) {
  return {
    id: row.id,
    name: row.name || '',
    email: row.email || '',
    pronouns: row.pronouns || '',
    roles: row.roles || [],
    bio: row.bio || '',
    grade: row.grade || '',
    profileImage: row.profile_image || '',
    createdAt: row.created_at,
  }
}

export function useStaff() {
  const [staff, setStaff]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    if (!db) {
      setStaff(FALLBACK_STAFF)
      setLoading(false)
      return () => {}
    }

    async function fetchStaff() {
      const { data, error: err } = await db
        .from(STAFF_COLLECTION)
        .select('*')
        .order('name', { ascending: true })
      if (err) { setError(err.message); setLoading(false); return }
      setStaff(data?.length > 0 ? data.map(toStaff) : FALLBACK_STAFF)
      setLoading(false)
      setError('')
    }

    fetchStaff()

    const channel = db
      .channel('staff-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: STAFF_COLLECTION }, fetchStaff)
      .subscribe()

    return () => db.removeChannel(channel)
  }, [])

  async function createStaffMember({ name, email = '', roles = [], bio = '', grade = '' }) {
    if (!db) return null
    const { data, error: err } = await db
      .from(STAFF_COLLECTION)
      .insert({ name, email, roles: Array.isArray(roles) ? roles : [], bio, grade })
      .select('id')
      .single()
    if (err) return null
    return data.id
  }

  async function updateStaffMember(id, updates) {
    if (!db) return
    const row = {}
    if (updates.name !== undefined)         row.name = updates.name
    if (updates.email !== undefined)        row.email = updates.email
    if (updates.pronouns !== undefined)     row.pronouns = updates.pronouns
    if (updates.roles !== undefined)        row.roles = updates.roles
    if (updates.bio !== undefined)          row.bio = updates.bio
    if (updates.grade !== undefined)        row.grade = updates.grade
    if (updates.profileImage !== undefined) row.profile_image = updates.profileImage
    await db.from(STAFF_COLLECTION).update(row).eq('id', id)
  }

  async function removeStaffMember(id) {
    if (!db) return
    await db.from(STAFF_COLLECTION).delete().eq('id', id)
  }

  async function addRoleToStaff(id, role) {
    if (!db) return
    const member = staff.find(s => s.id === id)
    if (member) {
      const roles = Array.isArray(member.roles) ? member.roles : []
      if (!roles.includes(role)) {
        await updateStaffMember(id, { roles: [...roles, role] })
      }
    }
  }

  async function removeRoleFromStaff(id, role) {
    if (!db) return
    const member = staff.find(s => s.id === id)
    if (member) {
      const roles = Array.isArray(member.roles) ? member.roles : []
      await updateStaffMember(id, { roles: roles.filter(r => r !== role) })
    }
  }

  return {
    staff, loading, error,
    createStaffMember, updateStaffMember, removeStaffMember,
    addRoleToStaff, removeRoleFromStaff,
    availableRoles: AVAILABLE_ROLES,
  }
}
