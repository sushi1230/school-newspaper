/**
 * Storage API — Supabase Storage backend, same public interface.
 */

import { supabase } from '../../lib/supabase'
import { isConfigured } from './config'

const BUCKET = 'media'

export const uploadFile = async (file, path) => {
  if (!isConfigured) throw new Error('Storage not configured')
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true })
  if (error) throw error
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export const uploadFileWithProgress = (file, path, onProgress) => {
  // Supabase storage doesn't expose upload progress in the JS client yet.
  // Simulate progress then do the upload.
  return new Promise((resolve, reject) => {
    if (onProgress) onProgress(10)
    uploadFile(file, path)
      .then(url => { if (onProgress) onProgress(100); resolve(url) })
      .catch(reject)
  })
}

export const getFileURL = async (path) => {
  if (!isConfigured) throw new Error('Storage not configured')
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export const deleteFile = async (path) => {
  if (!isConfigured) throw new Error('Storage not configured')
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}

export const listFiles = async (path) => {
  if (!isConfigured) return []
  const { data, error } = await supabase.storage.from(BUCKET).list(path)
  if (error) return []
  return (data || []).map(item => ({
    name: item.name,
    fullPath: `${path}/${item.name}`,
    bucket: BUCKET,
  }))
}
