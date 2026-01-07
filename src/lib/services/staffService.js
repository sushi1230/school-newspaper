/**
 * Staff Service
 * Business logic for staff management
 */

import {
  addDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  subscribeToCollection
} from '../../api/firebase/firestore'
import { COLLECTIONS, AVAILABLE_ROLES } from '../models/constants'

/**
 * Create a new staff member
 */
export const createStaffMember = async (staffData) => {
  const {
    name,
    email = '',
    roles = [],
    bio = '',
    grade = '',
    profileImage = ''
  } = staffData

  const staff = {
    name,
    email,
    roles: Array.isArray(roles) ? roles : [],
    bio,
    grade,
    profileImage
  }

  return await addDocument(COLLECTIONS.STAFF, staff)
}

/**
 * Get a staff member by ID
 */
export const getStaffMember = async (id) => {
  return await getDocument(COLLECTIONS.STAFF, id)
}

/**
 * Update a staff member
 */
export const updateStaffMember = async (id, updates) => {
  return await updateDocument(COLLECTIONS.STAFF, id, updates)
}

/**
 * Delete a staff member
 */
export const deleteStaffMember = async (id) => {
  return await deleteDocument(COLLECTIONS.STAFF, id)
}

/**
 * Subscribe to all staff members
 */
export const subscribeToStaff = (callback) => {
  return subscribeToCollection(
    COLLECTIONS.STAFF,
    callback,
    { orderByField: 'name', orderDirection: 'asc' }
  )
}

/**
 * Add a role to a staff member
 */
export const addRoleToStaff = async (staffId, role) => {
  const staff = await getStaffMember(staffId)
  if (!staff) return

  const roles = Array.isArray(staff.roles) ? staff.roles : []
  if (!roles.includes(role)) {
    await updateStaffMember(staffId, { roles: [...roles, role] })
  }
}

/**
 * Remove a role from a staff member
 */
export const removeRoleFromStaff = async (staffId, role) => {
  const staff = await getStaffMember(staffId)
  if (!staff) return

  const roles = Array.isArray(staff.roles) ? staff.roles : []
  await updateStaffMember(staffId, { roles: roles.filter(r => r !== role) })
}

/**
 * Get staff by role
 */
export const getStaffByRole = (role, callback) => {
  return subscribeToCollection(
    COLLECTIONS.STAFF,
    (allStaff) => {
      const filtered = allStaff.filter(staff =>
        staff.roles && staff.roles.includes(role)
      )
      callback(filtered)
    },
    { orderByField: 'name', orderDirection: 'asc' }
  )
}

/**
 * Get available roles
 */
export const getAvailableRoles = () => {
  return AVAILABLE_ROLES
}
