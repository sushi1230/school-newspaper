/**
 * Firebase Firestore shim — same API, backed by Supabase.
 * Aliased via vite.config.js so existing imports work unchanged.
 */

import { supabase } from '../supabase'

// ── Type markers ───────────────────────────────────────────────────────────
const T_COLLECTION = 'collection'
const T_DOC        = 'doc'
const T_QUERY      = 'query'
const T_WHERE      = 'where'
const T_ORDERBY    = 'orderBy'
const T_LIMIT      = 'limit'
const T_INCREMENT  = 'increment'

// ── Ref builders ───────────────────────────────────────────────────────────
export function collection(_db, name) {
  return { _t: T_COLLECTION, _name: name }
}

export function doc(_db, name, id) {
  // Supports both doc(db, 'table', 'id') and doc(collectionRef, 'id')
  if (_db && _db._t === T_COLLECTION) {
    return { _t: T_DOC, _name: _db._name, _id: name }
  }
  return { _t: T_DOC, _name: name, _id: id }
}

// ── Query constraints ──────────────────────────────────────────────────────
export function query(ref, ...constraints) {
  return { _t: T_QUERY, _ref: ref, _constraints: constraints }
}

export function where(field, op, value) {
  return { _t: T_WHERE, field, op, value }
}

export function orderBy(field, dir = 'asc') {
  return { _t: T_ORDERBY, field, dir }
}

export function limit(n) {
  return { _t: T_LIMIT, n }
}

export function serverTimestamp() {
  return new Date().toISOString()
}

export function increment(n = 1) {
  return { _t: T_INCREMENT, n }
}

// ── Internal: apply constraints to a supabase query ───────────────────────
function applyConstraints(q, constraints) {
  for (const c of constraints) {
    if (c._t === T_WHERE) {
      if      (c.op === '==')             q = q.eq(c.field, c.value)
      else if (c.op === '!=')             q = q.neq(c.field, c.value)
      else if (c.op === 'in')             q = q.in(c.field, c.value)
      else if (c.op === '>') q = q.gt(c.field, c.value)
      else if (c.op === '<') q = q.lt(c.field, c.value)
      else if (c.op === '>=') q = q.gte(c.field, c.value)
      else if (c.op === '<=') q = q.lte(c.field, c.value)
      else if (c.op === 'array-contains') q = q.contains(c.field, [c.value])
    } else if (c._t === T_ORDERBY) {
      q = q.order(c.field, { ascending: c.dir !== 'desc' })
    } else if (c._t === T_LIMIT) {
      q = q.limit(c.n)
    }
  }
  return q
}

function getTableName(ref) {
  if (ref._t === T_QUERY)      return ref._ref._name
  if (ref._t === T_COLLECTION) return ref._name
  if (ref._t === T_DOC)        return ref._name
  return ref._name || ref
}

// ── Snapshot shape (compatible with Firestore snapshot API) ───────────────
function makeSnapshot(rows) {
  const docs = rows.map(row => ({
    id: row.id,
    exists: () => true,
    data: () => ({ ...row }),
  }))
  return {
    docs,
    forEach: (cb) => docs.forEach(cb),
    empty: docs.length === 0,
    size: docs.length,
  }
}

function makeDocSnapshot(id, data) {
  return {
    id,
    exists: () => !!data,
    data: () => (data ? { ...data } : null),
  }
}

// ── Read operations ────────────────────────────────────────────────────────
export async function getDocs(ref) {
  if (!supabase) return makeSnapshot([])

  let q = supabase.from(getTableName(ref)).select('*')
  if (ref._t === T_QUERY) q = applyConstraints(q, ref._constraints)
  const { data, error } = await q
  if (error) throw error
  return makeSnapshot(data || [])
}

export async function getDoc(docRef) {
  if (!supabase) return makeDocSnapshot(docRef._id, null)
  const { data, error } = await supabase
    .from(docRef._name)
    .select('*')
    .eq('id', docRef._id)
    .maybeSingle()
  if (error) throw error
  return makeDocSnapshot(docRef._id, data)
}

// ── Write operations ───────────────────────────────────────────────────────
export async function addDoc(collectionRef, data) {
  if (!supabase) return { id: null }
  const { data: row, error } = await supabase
    .from(collectionRef._name)
    .insert(data)
    .select('id')
    .single()
  if (error) throw error
  return { id: row.id }
}

export async function setDoc(docRef, data, options = {}) {
  if (!supabase) return
  const payload = { id: docRef._id, ...data }
  const { error } = options.merge
    ? await supabase.from(docRef._name).upsert(payload)
    : await supabase.from(docRef._name).upsert(payload)
  if (error) throw error
}

export async function updateDoc(docRef, updates) {
  if (!supabase) return

  // Split normal updates from increment fields
  const normal = {}
  const increments = []
  for (const [key, val] of Object.entries(updates)) {
    if (val && typeof val === 'object' && val._t === T_INCREMENT) {
      increments.push({ key, n: val.n })
    } else {
      normal[key] = val
    }
  }

  if (Object.keys(normal).length > 0) {
    const { error } = await supabase.from(docRef._name).update(normal).eq('id', docRef._id)
    if (error) throw error
  }

  for (const { key, n } of increments) {
    const { data } = await supabase.from(docRef._name).select(key).eq('id', docRef._id).single()
    if (data) {
      await supabase.from(docRef._name).update({ [key]: (data[key] || 0) + n }).eq('id', docRef._id)
    }
  }
}

export async function deleteDoc(docRef) {
  if (!supabase) return
  const { error } = await supabase.from(docRef._name).delete().eq('id', docRef._id)
  if (error) throw error
}

// ── Real-time listener ─────────────────────────────────────────────────────
export function onSnapshot(ref, onNext, onError) {
  if (!supabase) {
    if (ref._t === T_DOC) {
      onNext(makeDocSnapshot(ref._id, null))
    } else {
      onNext(makeSnapshot([]))
    }
    return () => {}
  }

  const isDoc = ref._t === T_DOC
  const tableName = getTableName(ref)
  const channelId = `snap-${tableName}-${isDoc ? ref._id : 'all'}-${Date.now()}`

  async function fetchAndNotify() {
    try {
      if (isDoc) {
        const snap = await getDoc(ref)
        onNext(snap)
      } else {
        const snap = await getDocs(ref)
        onNext(snap)
      }
    } catch (err) {
      if (onError) onError(err)
    }
  }

  fetchAndNotify()

  const channel = supabase
    .channel(channelId)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: tableName,
      ...(isDoc ? { filter: `id=eq.${ref._id}` } : {}),
    }, fetchAndNotify)
    .subscribe()

  return () => supabase.removeChannel(channel)
}

// ── Batch writes ───────────────────────────────────────────────────────────
export function writeBatch(_db) {
  const ops = []
  return {
    set(docRef, data, opts)  { ops.push({ type: 'set', docRef, data, opts }); return this },
    update(docRef, data)     { ops.push({ type: 'update', docRef, data }); return this },
    delete(docRef)           { ops.push({ type: 'delete', docRef }); return this },
    async commit() {
      for (const op of ops) {
        if (op.type === 'set')    await setDoc(op.docRef, op.data, op.opts)
        if (op.type === 'update') await updateDoc(op.docRef, op.data)
        if (op.type === 'delete') await deleteDoc(op.docRef)
      }
    },
  }
}
