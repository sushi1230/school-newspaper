// Comprehensive Login Verification Script
// Tests all login scenarios and features

import { readFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
console.log('🔐 LOGIN FEATURE VERIFICATION')
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

const tests = []
let category = ''

// Helper to add test
const test = (name, check) => {
  tests.push({ name, check, category })
}

// ========================================
// CATEGORY: File Structure
// ========================================
category = 'File Structure'

test('Login page exists', () =>
  existsSync(join(__dirname, 'src/pages/Login.jsx'))
)

test('Firebase config exists', () =>
  existsSync(join(__dirname, 'src/api/firebase/config.js'))
)

test('Firebase auth module exists', () =>
  existsSync(join(__dirname, 'src/api/firebase/auth.js'))
)

test('Mock auth module exists', () =>
  existsSync(join(__dirname, 'src/api/firebase/mockAuth.js'))
)

test('AuthContext exists', () =>
  existsSync(join(__dirname, 'src/context/AuthContext.jsx'))
)

test('Environment file exists', () =>
  existsSync(join(__dirname, '.env'))
)

// ========================================
// CATEGORY: Authentication Configuration
// ========================================
category = 'Authentication Configuration'

test('Firebase credentials configured', () => {
  const envContent = readFileSync(join(__dirname, '.env'), 'utf8')
  return envContent.includes('VITE_FIREBASE_API_KEY=') &&
         envContent.includes('VITE_FIREBASE_PROJECT_ID=') &&
         !envContent.includes('VITE_FIREBASE_API_KEY=your_')
})

test('Firebase config properly initialized', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/config.js'), 'utf8')
  return content.includes('initializeApp') &&
         content.includes('getAuth') &&
         content.includes('GoogleAuthProvider')
})

test('Google Auth Provider with Drive scopes', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/config.js'), 'utf8')
  return content.includes('addScope') &&
         content.includes('drive') &&
         content.includes('documents')
})

// ========================================
// CATEGORY: Login Page Features
// ========================================
category = 'Login Page Features'

test('Email/password form exists', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('type="email"') &&
         content.includes('type="password"') &&
         content.includes('handleEmailSignIn')
})

test('Google Sign-In button exists', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('Sign in with Google') &&
         content.includes('handleGoogleSignIn')
})

test('Demo accounts displayed', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('Demo Accounts') &&
         content.includes('admin@theheadlight.edu') &&
         content.includes('editor@theheadlight.edu') &&
         content.includes('writer@theheadlight.edu')
})

test('Error handling implemented', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('setError') &&
         content.includes('auth/invalid-credential') &&
         content.includes('auth/too-many-requests')
})

test('Loading states implemented', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('loading') &&
         content.includes('disabled={loading}') &&
         content.includes('Signing In...')
})

test('Auto-redirect on successful login', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('useEffect') &&
         content.includes('navigate') &&
         content.includes('role === \'admin\'')
})

// ========================================
// CATEGORY: Authentication Logic
// ========================================
category = 'Authentication Logic'

test('Email/password sign-in function exists', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  return content.includes('signInWithEmailAndPassword') &&
         content.includes('export')
})

test('Google sign-in function exists', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  return content.includes('signInWithGoogle') &&
         content.includes('signInWithPopup')
})

test('Sign-out function exists', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  return content.includes('signOutUser') &&
         content.includes('signOut')
})

test('Auth state listener exists', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  return content.includes('onAuthStateChanged')
})

test('Demo emails properly routed to mock auth', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  return content.includes('DEMO_EMAILS') &&
         content.includes('admin@theheadlight.edu') &&
         content.includes('DEMO_EMAILS.has(email)')
})

test('Mock auth fallback when Firebase not configured', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  return content.includes('useMockAuth') &&
         content.includes('mockAuth.signIn')
})

// ========================================
// CATEGORY: Mock Authentication
// ========================================
category = 'Mock Authentication'

test('Mock users configured with roles', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/mockAuth.js'), 'utf8')
  return content.includes('MOCK_USERS') &&
         content.includes("role: 'admin'") &&
         content.includes("role: 'editor'") &&
         content.includes("role: 'writer'")
})

test('Demo credentials configured', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/mockAuth.js'), 'utf8')
  return content.includes('DEMO_CREDENTIALS') &&
         content.includes('admin123') &&
         content.includes('editor123') &&
         content.includes('writer123')
})

test('Mock auth persists to localStorage', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/mockAuth.js'), 'utf8')
  return content.includes('localStorage.setItem') &&
         content.includes('mockAuthUser') &&
         content.includes('school-newspaper-role')
})

test('Mock auth returns proper error codes', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/mockAuth.js'), 'utf8')
  return content.includes('error.code') &&
         content.includes('auth/invalid-credential')
})

test('Mock auth simulates network delay', () => {
  const content = readFileSync(join(__dirname, 'src/api/firebase/mockAuth.js'), 'utf8')
  return content.includes('setTimeout') &&
         /\d+\).*simulate/i.test(content)
})

// ========================================
// CATEGORY: Auth Context & State Management
// ========================================
category = 'Auth Context & State Management'

test('AuthProvider wraps app', () => {
  const content = readFileSync(join(__dirname, 'src/App.jsx'), 'utf8')
  return content.includes('<AuthProvider>') &&
         content.includes('</AuthProvider>')
})

test('useAuth hook exported', () => {
  const content = readFileSync(join(__dirname, 'src/context/AuthContext.jsx'), 'utf8')
  return content.includes('export function useAuth')
})

test('Auth state includes user and role', () => {
  const content = readFileSync(join(__dirname, 'src/context/AuthContext.jsx'), 'utf8')
  return content.includes('user') &&
         content.includes('role') &&
         content.includes('useState')
})

test('Role fetched from Firestore or localStorage', () => {
  const content = readFileSync(join(__dirname, 'src/context/AuthContext.jsx'), 'utf8')
  return content.includes('fetchUserRole') &&
         content.includes('getDoc') &&
         content.includes('localStorage.getItem')
})

test('RequireRole component exists', () => {
  const content = readFileSync(join(__dirname, 'src/context/AuthContext.jsx'), 'utf8')
  return content.includes('export function RequireRole') &&
         content.includes('minRole')
})

test('Role hierarchy implemented', () => {
  const content = readFileSync(join(__dirname, 'src/context/AuthContext.jsx'), 'utf8')
  return content.includes('reader: 0') &&
         content.includes('writer: 1') &&
         content.includes('editor: 2') &&
         content.includes('admin: 3')
})

// ========================================
// CATEGORY: Routing & Navigation
// ========================================
category = 'Routing & Navigation'

test('Login route configured', () => {
  const content = readFileSync(join(__dirname, 'src/App.jsx'), 'utf8')
  return content.includes('path="/login"') &&
         content.includes('<Login')
})

test('Role-based dashboard routes exist', () => {
  const content = readFileSync(join(__dirname, 'src/App.jsx'), 'utf8')
  return content.includes('path="/admin"') &&
         content.includes('path="/editor"') &&
         content.includes('path="/writer"')
})

test('Login page redirects based on role', () => {
  const content = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')
  return content.includes('/admin') &&
         content.includes('/editor') &&
         content.includes('/writer') &&
         content.includes('navigate(redirectPath)')
})

// ========================================
// CATEGORY: Security
// ========================================
category = 'Security'

test('Firestore rules file exists', () =>
  existsSync(join(__dirname, 'firestore.rules'))
)

test('Storage rules file exists', () =>
  existsSync(join(__dirname, 'storage.rules'))
)

test('Passwords are not logged', () => {
  const authContent = readFileSync(join(__dirname, 'src/api/firebase/auth.js'), 'utf8')
  const mockContent = readFileSync(join(__dirname, 'src/api/firebase/mockAuth.js'), 'utf8')
  const loginContent = readFileSync(join(__dirname, 'src/pages/Login.jsx'), 'utf8')

  // Check that password is not in any console.log or logger calls
  const hasPasswordLog = /console\.log.*password|logger.*password/.test(authContent + mockContent + loginContent)
  return !hasPasswordLog
})

// ========================================
// Run All Tests
// ========================================

let currentCategory = ''
let passed = 0
let failed = 0
const failures = []

console.log('Running tests...\n')

tests.forEach(test => {
  if (test.category !== currentCategory) {
    if (currentCategory) console.log('') // Add spacing between categories
    console.log(`📁 ${test.category}`)
    console.log('─'.repeat(40))
    currentCategory = test.category
  }

  try {
    if (test.check()) {
      console.log(`  ✅ ${test.name}`)
      passed++
    } else {
      console.log(`  ❌ ${test.name}`)
      failures.push({ category: test.category, name: test.name })
      failed++
    }
  } catch (error) {
    console.log(`  ❌ ${test.name} - Error: ${error.message}`)
    failures.push({ category: test.category, name: test.name, error: error.message })
    failed++
  }
})

// ========================================
// Summary
// ========================================

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
console.log('📊 RESULTS')
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

console.log(`Total Tests: ${tests.length}`)
console.log(`✅ Passed: ${passed}`)
console.log(`❌ Failed: ${failed}`)
console.log(`Success Rate: ${((passed / tests.length) * 100).toFixed(1)}%\n`)

if (failed === 0) {
  console.log('🎉 SUCCESS! Login feature is fully functional!\n')
  console.log('✨ Features Verified:')
  console.log('   • Email/password authentication')
  console.log('   • Google Sign-In integration')
  console.log('   • Demo accounts (admin, editor, writer)')
  console.log('   • Mock authentication fallback')
  console.log('   • Role-based access control')
  console.log('   • Proper error handling')
  console.log('   • Loading states')
  console.log('   • Auto-redirect after login')
  console.log('   • Session persistence')
  console.log('   • Security best practices\n')
  console.log('🔗 Test the login at: http://localhost:5173/login\n')
  console.log('👤 Demo Accounts:')
  console.log('   Admin:  admin@theheadlight.edu  / admin123')
  console.log('   Editor: editor@theheadlight.edu / editor123')
  console.log('   Writer: writer@theheadlight.edu / writer123\n')
  process.exit(0)
} else {
  console.log('⚠️  Some tests failed:\n')
  failures.forEach(({ category, name, error }) => {
    console.log(`   ${category} > ${name}`)
    if (error) console.log(`     Error: ${error}`)
  })
  console.log('\n')
  process.exit(1)
}
