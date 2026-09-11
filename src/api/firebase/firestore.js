/**
 * Firestore API
 * All Firestore database operations
 */

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore'
import { db, isConfigured } from './config'
import logger from '../../utils/logger'

/**
 * Get a collection reference
 */
export const getCollectionRef = (collectionName) => {
  if (!isConfigured || !db) return null
  return collection(db, collectionName)
}

/**
 * Get a document reference
 */
export const getDocRef = (collectionName, docId) => {
  if (!isConfigured || !db) return null
  return doc(db, collectionName, docId)
}

/**
 * Add a document to a collection
 */
export const addDocument = async (collectionName, data) => {
  if (!isConfigured || !db) return null
  const ref = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp()
  })
  return ref.id
}

/**
 * Get a single document
 */
export const getDocument = async (collectionName, docId) => {
  if (!isConfigured || !db) return null
  const docRef = doc(db, collectionName, docId)
  const docSnap = await getDoc(docRef)
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
}

/**
 * Get all documents from a collection
 */
export const getDocuments = async (collectionName, orderByField = null, orderDirection = 'asc') => {
  if (!isConfigured || !db) return []

  let q = collection(db, collectionName)
  if (orderByField) {
    q = query(q, orderBy(orderByField, orderDirection))
  }

  const snapshot = await getDocs(q)
  const docs = []
  snapshot.forEach((doc) => {
    docs.push({ id: doc.id, ...doc.data() })
  })
  return docs
}

/**
 * Update a document
 */
export const updateDocument = async (collectionName, docId, updates) => {
  if (!isConfigured || !db) return
  const docRef = doc(db, collectionName, docId)
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp()
  })
}

/**
 * Delete a document
 */
export const deleteDocument = async (collectionName, docId) => {
  if (!isConfigured || !db) return
  const docRef = doc(db, collectionName, docId)
  await deleteDoc(docRef)
}

/**
 * Subscribe to a collection
 */
export const subscribeToCollection = (collectionName, callback, options = {}) => {
  if (!isConfigured || !db) {
    callback([])
    return () => {}
  }

  const { orderByField = null, orderDirection = 'desc', whereConditions = [] } = options

  let q = collection(db, collectionName)

  // Apply where conditions
  whereConditions.forEach(([field, operator, value]) => {
    q = query(q, where(field, operator, value))
  })

  // Apply ordering
  if (orderByField) {
    q = query(q, orderBy(orderByField, orderDirection))
  }

  return onSnapshot(
    q,
    (snapshot) => {
      const docs = []
      snapshot.forEach((doc) => {
        docs.push({ id: doc.id, ...doc.data() })
      })
      callback(docs)
    },
    (error) => {
      logger.error(`[Firestore] Error subscribing to ${collectionName}:`, error)
      callback([])
    }
  )
}

/**
 * Subscribe to a single document
 */
export const subscribeToDocument = (collectionName, docId, callback) => {
  if (!isConfigured || !db) {
    callback(null)
    return () => {}
  }

  const docRef = doc(db, collectionName, docId)
  return onSnapshot(
    docRef,
    (doc) => {
      callback(doc.exists() ? { id: doc.id, ...doc.data() } : null)
    },
    (error) => {
      logger.error(`[Firestore] Error subscribing to document:`, error)
      callback(null)
    }
  )
}

/**
 * Increment a numeric field
 */
export const incrementField = async (collectionName, docId, field, amount = 1) => {
  if (!isConfigured || !db) return
  const docRef = doc(db, collectionName, docId)
  await updateDoc(docRef, { [field]: increment(amount) })
}

/**
 * Batch write operations
 */
export const batchWrite = async (operations) => {
  if (!isConfigured || !db) return

  const batch = writeBatch(db)

  operations.forEach(({ type, collectionName, docId, data }) => {
    const docRef = doc(db, collectionName, docId)

    switch (type) {
      case 'set':
        batch.set(docRef, data)
        break
      case 'update':
        batch.update(docRef, data)
        break
      case 'delete':
        batch.delete(docRef)
        break
    }
  })

  await batch.commit()
}

export { serverTimestamp }
