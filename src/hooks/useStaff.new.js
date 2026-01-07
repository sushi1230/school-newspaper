/**
 * useStaff Hook - Refactored
 * React hook for staff operations using the new service layer
 */

import { useEffect, useState } from 'react'
import {
  createStaffMember,
  getStaffMember,
  updateStaffMember,
  deleteStaffMember,
  subscribeToStaff,
  addRoleToStaff,
  removeRoleFromStaff,
  getAvailableRoles
} from '../lib/services/staffService'

export function useStaff() {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)

    const unsubscribe = subscribeToStaff((fetchedStaff) => {
      setStaff(fetchedStaff)
      setLoading(false)
      setError('')
    })

    return () => unsubscribe()
  }, [])

  // Wrap service functions to handle errors
  const handleCreateStaffMember = async (staffData) => {
    try {
      return await createStaffMember(staffData)
    } catch (err) {
      setError(err.message || 'Failed to create staff member')
      throw err
    }
  }

  const handleUpdateStaffMember = async (id, updates) => {
    try {
      await updateStaffMember(id, updates)
    } catch (err) {
      setError(err.message || 'Failed to update staff member')
      throw err
    }
  }

  const handleDeleteStaffMember = async (id) => {
    try {
      await deleteStaffMember(id)
    } catch (err) {
      setError(err.message || 'Failed to delete staff member')
      throw err
    }
  }

  const handleAddRole = async (id, role) => {
    try {
      await addRoleToStaff(id, role)
    } catch (err) {
      setError(err.message || 'Failed to add role')
      throw err
    }
  }

  const handleRemoveRole = async (id, role) => {
    try {
      await removeRoleFromStaff(id, role)
    } catch (err) {
      setError(err.message || 'Failed to remove role')
      throw err
    }
  }

  return {
    staff,
    loading,
    error,
    createStaffMember: handleCreateStaffMember,
    updateStaffMember: handleUpdateStaffMember,
    removeStaffMember: handleDeleteStaffMember,
    addRoleToStaff: handleAddRole,
    removeRoleFromStaff: handleRemoveRole,
    availableRoles: getAvailableRoles(),
  }
}
