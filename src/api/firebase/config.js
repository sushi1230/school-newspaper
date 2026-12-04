/**
 * Supabase client — replaces Firebase configuration.
 * Exports the same names (db, auth, storage, isConfigured) so existing imports keep working.
 */

import { supabase, isSupabaseConfigured } from '../../lib/supabase'

const FORCE_MOCK_AUTH = import.meta.env.VITE_FORCE_MOCK_AUTH === 'true'

export const isConfigured = isSupabaseConfigured && !FORCE_MOCK_AUTH

// db is the supabase client — hooks use db.from(...) instead of Firestore calls
export const db      = isConfigured ? supabase : null
export const auth    = isConfigured ? supabase.auth : null
export const storage = isConfigured ? supabase.storage : null

// Kept for backward-compat (nothing uses these with Supabase)
export const app            = null
export const googleProvider = null
