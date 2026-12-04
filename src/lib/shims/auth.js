/**
 * Firebase Auth shim — re-exports from our centralized auth module.
 * Aliased via vite.config.js so existing imports work unchanged.
 */

export { onAuthStateChanged } from '../../api/firebase/auth'

// No-op stubs for anything else that might be imported
export const getAuth = () => null
export class GoogleAuthProvider {
  addScope() { return this }
  static credentialFromResult() { return null }
}
export const signInWithPopup = () => Promise.resolve()
export const signOut = () => Promise.resolve()
export const signInWithEmailAndPassword = () => Promise.resolve()
export const createUserWithEmailAndPassword = () => Promise.resolve()
export const sendPasswordResetEmail = () => Promise.resolve()
export const sendSignInLinkToEmail = () => Promise.resolve()
export const isSignInWithEmailLink = () => false
export const signInWithEmailLink = () => Promise.resolve()
