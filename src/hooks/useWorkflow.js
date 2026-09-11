import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { doc, getDoc, onSnapshot } from 'firebase/firestore'
import logger from '../utils/logger'

const DEFAULT_STEPS = [
  'Draft',
  'In Progress',
  'Editing',
  'Ready to Publish',
  'Published'
]

export function useWorkflow() {
  const [steps, setSteps] = useState(DEFAULT_STEPS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!db) {
      setSteps(DEFAULT_STEPS)
      setLoading(false)
      return () => {}
    }

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'workflow'),
      (docSnap) => {
        if (docSnap.exists() && Array.isArray(docSnap.data().steps)) {
          setSteps(docSnap.data().steps)
        } else {
          setSteps(DEFAULT_STEPS)
        }
        setLoading(false)
      },
      (error) => {
        logger.error('Error loading workflow:', error)
        setSteps(DEFAULT_STEPS)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  return { steps, loading, defaultSteps: DEFAULT_STEPS }
}
