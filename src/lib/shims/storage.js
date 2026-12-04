/**
 * Firebase Storage shim — same API, backed by Supabase Storage.
 * Aliased via vite.config.js so existing imports work unchanged.
 */

import { supabase } from '../supabase'

const BUCKET = 'media'

export function ref(_storage, path) {
  return { _path: path }
}

export async function uploadBytes(storageRef, file) {
  if (!supabase) throw new Error('Storage not configured')
  const { error } = await supabase.storage.from(BUCKET).upload(storageRef._path, file, { upsert: true })
  if (error) throw error
  return { ref: storageRef }
}

export async function getDownloadURL(storageRef) {
  if (!supabase) throw new Error('Storage not configured')
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storageRef._path)
  return data.publicUrl
}

export async function deleteObject(storageRef) {
  if (!supabase) throw new Error('Storage not configured')
  const { error } = await supabase.storage.from(BUCKET).remove([storageRef._path])
  if (error) throw error
}

export async function listAll(storageRef) {
  if (!supabase) return { items: [] }
  const path = storageRef._path || ''
  const { data, error } = await supabase.storage.from(BUCKET).list(path)
  if (error) return { items: [] }
  return {
    items: (data || []).map(item => ({
      name: item.name,
      fullPath: `${path}/${item.name}`,
      bucket: BUCKET,
    })),
  }
}

export async function uploadBytesResumable(storageRef, file) {
  // Supabase doesn't support progress yet — fake progress then upload
  const uploadTask = {
    _promise: uploadBytes(storageRef, file),
    _callbacks: { progress: [], error: [], complete: [] },
    on(event, progressCb, errorCb, completeCb) {
      if (progressCb) this._callbacks.progress.push(progressCb)
      if (errorCb)    this._callbacks.error.push(errorCb)
      if (completeCb) this._callbacks.complete.push(completeCb)
      this._promise
        .then(snapshot => {
          // Fake progress snapshot
          this._callbacks.progress.forEach(cb => cb({ bytesTransferred: 1, totalBytes: 1 }))
          this._callbacks.complete.forEach(cb => cb())
          this.snapshot = snapshot
        })
        .catch(err => this._callbacks.error.forEach(cb => cb(err)))
      return this
    },
    snapshot: null,
  }
  return uploadTask
}
