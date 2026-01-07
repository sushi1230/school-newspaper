/**
 * Firebase Storage API
 * Handles file uploads and storage operations
 */

import {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll
} from 'firebase/storage'
import { storage, isConfigured } from './config'

/**
 * Upload a file to storage
 * @param {File} file - File to upload
 * @param {string} path - Storage path
 * @returns {Promise<string>} Download URL
 */
export const uploadFile = async (file, path) => {
  if (!isConfigured || !storage) {
    throw new Error('Firebase Storage not configured')
  }

  const storageRef = ref(storage, path)
  const snapshot = await uploadBytes(storageRef, file)
  return await getDownloadURL(snapshot.ref)
}

/**
 * Upload file with progress tracking
 * @param {File} file - File to upload
 * @param {string} path - Storage path
 * @param {Function} onProgress - Progress callback (percent)
 * @returns {Promise<string>} Download URL
 */
export const uploadFileWithProgress = (file, path, onProgress) => {
  return new Promise((resolve, reject) => {
    if (!isConfigured || !storage) {
      reject(new Error('Firebase Storage not configured'))
      return
    }

    const storageRef = ref(storage, path)
    const uploadTask = uploadBytesResumable(storageRef, file)

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        if (onProgress) onProgress(progress)
      },
      (error) => reject(error),
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
        resolve(downloadURL)
      }
    )
  })
}

/**
 * Get download URL for a file
 * @param {string} path - Storage path
 * @returns {Promise<string>} Download URL
 */
export const getFileURL = async (path) => {
  if (!isConfigured || !storage) {
    throw new Error('Firebase Storage not configured')
  }

  const storageRef = ref(storage, path)
  return await getDownloadURL(storageRef)
}

/**
 * Delete a file from storage
 * @param {string} path - Storage path
 */
export const deleteFile = async (path) => {
  if (!isConfigured || !storage) {
    throw new Error('Firebase Storage not configured')
  }

  const storageRef = ref(storage, path)
  await deleteObject(storageRef)
}

/**
 * List all files in a directory
 * @param {string} path - Storage path
 * @returns {Promise<Array>} List of files
 */
export const listFiles = async (path) => {
  if (!isConfigured || !storage) {
    return []
  }

  const storageRef = ref(storage, path)
  const result = await listAll(storageRef)

  return result.items.map(item => ({
    name: item.name,
    fullPath: item.fullPath,
    bucket: item.bucket
  }))
}
