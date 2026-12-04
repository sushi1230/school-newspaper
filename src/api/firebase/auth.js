/**
 * Authentication — Supabase backend, same public API as before.
 * Mock auth is preserved for dev / demo accounts.
 */

import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import * as mockAuth from './mockAuth'
import { authLogger } from '../../utils/logger'

const FORCE_MOCK_AUTH = import.meta.env.VITE_FORCE_MOCK_AUTH === 'true'
export const useMockAuth = !isSupabaseConfigured || FORCE_MOCK_AUTH

// Demo accounts that always use mock auth (school pps.net accounts blocked from OAuth)
const DEMO_EMAILS = new Set([
  'admin@theheadlight.edu',
  'editor@theheadlight.edu',
  'writer@theheadlight.edu',
  'ldevlin4804@student.pps.net',
  'eblaine9994@student.pps.net',
  'mmalempati0016@student.pps.net',
  'mpearson3573@student.pps.net',
  'mstone1989@student.pps.net',
  'njaitla8485@student.pps.net',
  'nmende3005@student.pps.net',
  'scoltoff0813@student.pps.net',
  'tginsberg5881@student.pps.net',
  'jolson7724@student.pps.net',
  'jvaron0301@student.pps.net',
  'vpascual1013@student.pps.net',
  'sreuther3302@student.pps.net',
  'thoward3569@student.pps.net',
  'preynolds1856@student.pps.net',
  'athompson9908@student.pps.net',
  'wfagan5911@student.pps.net',
])

function normalizeSupabaseUser(user) {
  return {
    uid: user.id,
    email: user.email,
    displayName: user.user_metadata?.full_name || user.user_metadata?.name || user.email,
    photoURL: user.user_metadata?.avatar_url || null,
    emailVerified: user.email_confirmed_at != null,
  }
}

export const signInWithGoogle = async () => {
  if (useMockAuth) {
    return mockAuth.signInWithGoogle()
  }
  const { error, data } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      scopes: 'openid email profile https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/documents',
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
  })
  if (error) throw error
  return data
}

export const getGoogleAccessToken = () => {
  return localStorage.getItem('google_access_token')
}

export const signInWithEmailAndPassword = async (email, password) => {
  if (useMockAuth || DEMO_EMAILS.has(email)) {
    return mockAuth.signInWithEmailAndPassword(email, password)
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return { user: normalizeSupabaseUser(data.user) }
}

export const createUserWithEmailAndPassword = async (email, password) => {
  if (useMockAuth) {
    return mockAuth.createUserWithEmailAndPassword(email, password)
  }
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return { user: normalizeSupabaseUser(data.user) }
}

export const signOutUser = async () => {
  await mockAuth.signOutUser()
  if (!useMockAuth) {
    const { error } = await supabase.auth.signOut()
    if (error) authLogger.error('Supabase sign out error', error)
  }
}

export const onAuthStateChanged = (callback) => {
  if (useMockAuth) {
    return mockAuth.onAuthStateChanged(callback)
  }

  // Fire immediately with current session
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      if (session.provider_token) {
        localStorage.setItem('google_access_token', session.provider_token)
      }
      callback(normalizeSupabaseUser(session.user))
    } else if (!mockAuth.auth.currentUser) {
      callback(null)
    }
  })

  // Subscribe to future changes
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      // Store Google access token for Drive/Docs API calls
      if (session.provider_token) {
        localStorage.setItem('google_access_token', session.provider_token)
      }
      callback(normalizeSupabaseUser(session.user))
    } else if (!mockAuth.auth.currentUser) {
      callback(null)
    }
  })

  // Also bridge mock auth (demo accounts)
  const unsubMock = mockAuth.onAuthStateChanged(async (mockUser) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) callback(mockUser)
  })

  return () => {
    subscription.unsubscribe()
    unsubMock()
  }
}

export const sendPasswordResetEmail = async (email) => {
  if (useMockAuth || DEMO_EMAILS.has(email)) {
    return mockAuth.sendPasswordResetEmail(email)
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login`,
  })
  if (error) throw error
}

export const sendMagicLink = async (email) => {
  if (useMockAuth || import.meta.env.DEV) {
    return mockAuth.sendMagicLink(email)
  }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}/login` },
  })
  if (error) throw error
}

export const isMagicLinkCallback = () => {
  if (useMockAuth || import.meta.env.DEV) {
    return new URLSearchParams(window.location.search).has('mockMagicLink')
  }
  // Supabase appends #access_token to the URL after magic-link click
  return window.location.hash.includes('access_token')
}

export const completeMagicLinkSignIn = async (email) => {
  if (useMockAuth || import.meta.env.DEV) {
    return mockAuth.completeMagicLinkSignIn(email)
  }
  // Supabase handles the token automatically via onAuthStateChange
  return Promise.resolve()
}

export const getCurrentUser = () => {
  if (useMockAuth) return mockAuth.getCurrentUser()
  if (mockAuth.auth.currentUser) return mockAuth.auth.currentUser
  // Synchronous check — may be null before session loads
  return null
}

export const isAuthenticated = () => Boolean(getCurrentUser())

export const getUserRole = () => {
  if (useMockAuth) return mockAuth.getUserRole()
  if (mockAuth.auth.currentUser) return mockAuth.getUserRole()
  return null
}
