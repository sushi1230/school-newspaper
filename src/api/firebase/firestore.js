/**
 * Database API — Supabase backend, same public interface as Firestore wrapper.
 */

import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import { isConfigured } from './config'
import logger from '../../utils/logger'

const NOW = () => new Date().toISOString()

export const serverTimestamp = () => NOW()

export const getCollectionRef = (_name) => null  // Not needed with Supabase
export const getDocRef        = (_col, _id) => null

export const addDocument = async (collectionName, data) => {
  if (!isConfigured) return null
  const { data: row, error } = await supabase
    .from(collectionName)
    .insert({ ...data, created_at: NOW() })
    .select('id')
    .single()
  if (error) { logger.error(`[DB] addDocument ${collectionName}`, error); return null }
  return row.id
}

export const getDocument = async (collectionName, docId) => {
  if (!isConfigured) return null
  const { data, error } = await supabase.from(collectionName).select('*').eq('id', docId).maybeSingle()
  if (error) { logger.error(`[DB] getDocument ${collectionName}`, error); return null }
  return data ? { ...data } : null
}

export const getDocuments = async (collectionName, orderByField = null, orderDirection = 'asc') => {
  if (!isConfigured) return []
  let q = supabase.from(collectionName).select('*')
  if (orderByField) q = q.order(orderByField, { ascending: orderDirection === 'asc' })
  const { data, error } = await q
  if (error) { logger.error(`[DB] getDocuments ${collectionName}`, error); return [] }
  return data || []
}

export const updateDocument = async (collectionName, docId, updates) => {
  if (!isConfigured) return
  const { error } = await supabase
    .from(collectionName)
    .update({ ...updates, updated_at: NOW() })
    .eq('id', docId)
  if (error) logger.error(`[DB] updateDocument ${collectionName}`, error)
}

export const deleteDocument = async (collectionName, docId) => {
  if (!isConfigured) return
  const { error } = await supabase.from(collectionName).delete().eq('id', docId)
  if (error) logger.error(`[DB] deleteDocument ${collectionName}`, error)
}

export const subscribeToCollection = (collectionName, callback, options = {}) => {
  if (!isConfigured) { callback([]); return () => {} }

  const { orderByField = null, orderDirection = 'desc', whereConditions = [] } = options

  async function fetch() {
    let q = supabase.from(collectionName).select('*')
    whereConditions.forEach(([field, op, value]) => {
      if (op === '==') q = q.eq(field, value)
      else if (op === '!=') q = q.neq(field, value)
      else if (op === '>') q = q.gt(field, value)
      else if (op === '<') q = q.lt(field, value)
      else if (op === 'array-contains') q = q.contains(field, [value])
    })
    if (orderByField) q = q.order(orderByField, { ascending: orderDirection === 'asc' })
    const { data, error } = await q
    if (error) { logger.error(`[DB] subscribeToCollection ${collectionName}`, error); callback([]); return }
    callback(data || [])
  }

  fetch()

  const channel = supabase
    .channel(`sub-${collectionName}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: collectionName }, fetch)
    .subscribe()

  return () => supabase.removeChannel(channel)
}

export const subscribeToDocument = (collectionName, docId, callback) => {
  if (!isConfigured) { callback(null); return () => {} }

  async function fetch() {
    const { data } = await supabase.from(collectionName).select('*').eq('id', docId).maybeSingle()
    callback(data || null)
  }

  fetch()

  const channel = supabase
    .channel(`sub-${collectionName}-${docId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: collectionName, filter: `id=eq.${docId}` }, fetch)
    .subscribe()

  return () => supabase.removeChannel(channel)
}

export const incrementField = async (collectionName, docId, field) => {
  if (!isConfigured) return
  // Fetch current value then increment
  const { data } = await supabase.from(collectionName).select(field).eq('id', docId).single()
  if (data) {
    await supabase.from(collectionName).update({ [field]: (data[field] || 0) + 1 }).eq('id', docId)
  }
}

export const batchWrite = async (operations) => {
  if (!isConfigured) return
  // Execute operations sequentially (Supabase doesn't have batched writes in the client SDK)
  for (const { type, collectionName, docId, data } of operations) {
    if (type === 'set' || type === 'update') {
      await supabase.from(collectionName).upsert({ id: docId, ...data })
    } else if (type === 'delete') {
      await supabase.from(collectionName).delete().eq('id', docId)
    }
  }
}
