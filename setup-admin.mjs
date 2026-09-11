import admin from 'firebase-admin'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

if (!getApps().length) {
  initializeApp({ projectId: 'ibwheadlight-79342' })
}

const auth = getAuth()
const db = getFirestore()

const EMAIL = 'wfagan5911@student.pps.net'
const PASSWORD = 'Headlight25'

async function setup() {
  let uid

  // Create or update the user in Firebase Auth
  try {
    const existing = await auth.getUserByEmail(EMAIL)
    uid = existing.uid
    await auth.updateUser(uid, { password: PASSWORD })
    console.log(`Updated password for existing user: ${EMAIL} (uid: ${uid})`)
  } catch (e) {
    if (e.code === 'auth/user-not-found') {
      const newUser = await auth.createUser({ email: EMAIL, password: PASSWORD, emailVerified: true })
      uid = newUser.uid
      console.log(`Created new user: ${EMAIL} (uid: ${uid})`)
    } else {
      throw e
    }
  }

  // Set role to admin in Firestore
  await db.collection('users').doc(uid).set({
    role: 'admin',
    email: EMAIL,
    updatedAt: new Date().toISOString()
  }, { merge: true })

  console.log(`Set role to admin in Firestore for uid: ${uid}`)
  console.log(`\nDone! Log in with:\n  Email:    ${EMAIL}\n  Password: ${PASSWORD}`)
}

setup().catch(err => { console.error(err); process.exit(1) })
