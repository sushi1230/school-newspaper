import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore'

const STAFF_COLLECTION = 'staff'

const AVAILABLE_ROLES = [
  'Writer',
  'Editor',
  'Copy Editor',
  'Artist',
  'Photographer',
  'Video Producer',
  'Social Media',
  'Section Leader'
]

export function useStaff() {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!db) {
      setStaff([])
      setLoading(false)
      return () => {}
    }

    const q = query(collection(db, STAFF_COLLECTION), orderBy('name', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      const rows = []
      snap.forEach((d) => {
        rows.push({ id: d.id, ...d.data() })
      })
      setStaff(rows)
      setLoading(false)
      setError('')
    }, (err) => {
      setError(err?.message || 'Failed to load staff')
      setLoading(false)
    })

    return () => unsub()
  }, [])

  async function createStaffMember({ name, email = '', roles = [], bio = '', grade = '' }) {
    if (!db) return null
    const ref = await addDoc(collection(db, STAFF_COLLECTION), {
      name,
      email,
      roles: Array.isArray(roles) ? roles : [],
      bio,
      grade,
      createdAt: new Date(),
    })
    return ref.id
  }

  async function updateStaffMember(id, updates) {
    if (!db) return
    await updateDoc(doc(db, STAFF_COLLECTION, id), updates)
  }

  async function removeStaffMember(id) {
    if (!db) return
    await deleteDoc(doc(db, STAFF_COLLECTION, id))
  }

  async function addRoleToStaff(id, role) {
    if (!db) return
    const staff_member = staff.find(s => s.id === id)
    if (staff_member) {
      const roles = Array.isArray(staff_member.roles) ? staff_member.roles : []
      if (!roles.includes(role)) {
        await updateStaffMember(id, { roles: [...roles, role] })
      }
    }
  }

  async function removeRoleFromStaff(id, role) {
    if (!db) return
    const staff_member = staff.find(s => s.id === id)
    if (staff_member) {
      const roles = Array.isArray(staff_member.roles) ? staff_member.roles : []
      await updateStaffMember(id, { roles: roles.filter(r => r !== role) })
    }
  }

  return {
    staff,
    loading,
    error,
    createStaffMember,
    updateStaffMember,
    removeStaffMember,
    addRoleToStaff,
    removeRoleFromStaff,
    availableRoles: AVAILABLE_ROLES,
  }
}
