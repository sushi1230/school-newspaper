# User Roles & Privileges Management Guide

This guide sets up a **proper role-based access control system** where admin privileges are stored in Firestore, not localStorage.

## 🎯 Architecture

```
User Signs In (Google Auth)
       ↓
Check Firestore /users/{uid} collection
       ↓
Get user role: reader | writer | editor | admin
       ↓
Show appropriate interface based on role
```

---

## Step 1: Create Users Collection in Firestore

### In Firebase Console:

1. Go to **Firestore Database**
2. Create a new collection: **`users`**
3. Add documents with this structure:

```javascript
/users/{userId}/
├── email: "admin@theheadlight.edu"
├── name: "Admin Name"
├── role: "admin"                    // reader | writer | editor | admin
├── joinedAt: timestamp
├── isActive: true
└── permissions: {
      canPublish: true,
      canEditArticles: true,
      canManageUsers: true,
      canAccessAnalytics: true
    }
```

---

## Step 2: User Roles Explained

### Role Hierarchy

```
reader (0)
    ↓
writer (1)
    ↓
editor (2)
    ↓
admin (3)
```

### Role Permissions

| Permission | Reader | Writer | Editor | Admin |
|-----------|--------|--------|--------|-------|
| View published articles | ✅ | ✅ | ✅ | ✅ |
| Submit articles | ❌ | ✅ | ✅ | ✅ |
| Edit own articles | ❌ | ✅ | ✅ | ✅ |
| Review submissions | ❌ | ❌ | ✅ | ✅ |
| Publish articles | ❌ | ❌ | ✅ | ✅ |
| Manage users | ❌ | ❌ | ❌ | ✅ |
| Access analytics | ❌ | ❌ | ❌ | ✅ |
| Manage site settings | ❌ | ❌ | ❌ | ✅ |

---

## Step 3: Update AuthContext to Use Firestore

### Update src/context/AuthContext.jsx:

```javascript
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { auth, signInWithGoogle, signOutUser, onAuthStateChanged } from '../firebase'
import { db } from '../firebase'
import { doc, getDoc } from 'firebase/firestore'

const AuthContext = createContext({
  role: 'reader',
  user: null,
  loading: true,
  signIn: () => {},
  signOut: () {}
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('reader')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        try {
          // Fetch user role from Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid)
          const userDoc = await getDoc(userDocRef)

          if (userDoc.exists()) {
            const userData = userDoc.data()
            setRole(userData.role || 'reader')
          } else {
            // Create default reader role if user doesn't exist
            setRole('reader')
          }
        } catch (error) {
          console.error('Error fetching user role:', error)
          setRole('reader')
        }
      } else {
        setRole('reader')
      }

      setLoading(false)
    })

    if (!auth) {
      setLoading(false)
    }

    return () => unsubscribe()
  }, [])

  const signIn = async () => {
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error('Sign in failed:', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      await signOutUser()
      setRole('reader')
      setUser(null)
    } catch (error) {
      console.error('Sign out failed:', error)
      throw error
    }
  }

  const value = useMemo(
    () => ({ role, user, loading, signIn, signOut }),
    [role, user, loading]
  )

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export function RequireRole({ minRole = 'editor', children }) {
  const order = { reader: 0, writer: 1, editor: 2, admin: 3 }
  const { role, loading } = useAuth()

  if (loading) {
    return (
      <main className="main-content">
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading...</div>
        </div>
      </main>
    )
  }

  if ((order[role] ?? 0) < (order[minRole] ?? 0)) {
    return (
      <main className="main-content">
        <div
          style={{
            textAlign: 'center',
            padding: 40,
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 12,
            border: '1px solid var(--border-color)',
            maxWidth: 500,
            margin: '0 auto'
          }}
        >
          <h2 style={{ margin: 0, marginBottom: 16, color: 'var(--accent-color)' }}>
            Access Denied
          </h2>
          <p style={{ margin: 0, marginBottom: 20, color: 'var(--text-secondary)' }}>
            This page requires {minRole} role or higher. Your current role: {role}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <a href="/login" className="primary">
              Sign In
            </a>
            <a href="/" className="secondary">
              Go Home
            </a>
          </div>
        </div>
      </main>
    )
  }

  return children
}

export function hasRole(userRole, minRole) {
  const order = { reader: 0, writer: 1, editor: 2, admin: 3 }
  return (order[userRole] ?? 0) >= (order[minRole] ?? 0)
}
```

---

## Step 4: Create Admin Management Page

Create `src/pages/UserManagement.jsx`:

```javascript
import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { collection, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore'
import { RequireRole } from '../context/AuthContext'

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState({})

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const usersRef = collection(db, 'users')
      const snapshot = await getDocs(usersRef)
      const userList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setUsers(userList)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateUserRole = async (userId, newRole) => {
    try {
      const userRef = doc(db, 'users', userId)
      await updateDoc(userRef, { role: newRole })
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
      alert(`User role updated to ${newRole}`)
    } catch (error) {
      console.error('Error updating user role:', error)
      alert('Failed to update user role')
    }
  }

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure? This will delete the user.')) {
      try {
        await deleteDoc(doc(db, 'users', userId))
        setUsers(users.filter(u => u.id !== userId))
        alert('User deleted')
      } catch (error) {
        console.error('Error deleting user:', error)
        alert('Failed to delete user')
      }
    }
  }

  return (
    <RequireRole minRole="admin">
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: 40 }}>
        <h1>User Management</h1>

        {loading ? (
          <p>Loading users...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ textAlign: 'left', padding: 12 }}>Email</th>
                <th style={{ textAlign: 'left', padding: 12 }}>Name</th>
                <th style={{ textAlign: 'left', padding: 12 }}>Role</th>
                <th style={{ textAlign: 'left', padding: 12 }}>Joined</th>
                <th style={{ textAlign: 'left', padding: 12 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12 }}>{user.email}</td>
                  <td style={{ padding: 12 }}>{user.name || 'N/A'}</td>
                  <td style={{ padding: 12 }}>
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      style={{ padding: 6 }}
                    >
                      <option value="reader">Reader</option>
                      <option value="writer">Writer</option>
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: 12 }}>
                    {user.joinedAt?.toDate?.().toLocaleDateString?.() || 'N/A'}
                  </td>
                  <td style={{ padding: 12 }}>
                    <button
                      onClick={() => deleteUser(user.id)}
                      style={{
                        backgroundColor: '#b00020',
                        color: 'white',
                        padding: '6px 12px',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </RequireRole>
  )
}
```

---

## Step 5: Add User Management to Admin Page

Update your AdminPanel to include a link to User Management:

```javascript
// In src/pages/AdminPanel.jsx
<nav>
  <ul>
    <li><a href="/admin/users">User Management</a></li>
    <li><a href="/admin/settings">Site Settings</a></li>
    <li><a href="/admin/analytics">Analytics</a></li>
  </ul>
</nav>
```

---

## Step 6: Add Route to App.jsx

```javascript
// Add to Routes in src/App.jsx
<Route path="/admin/users" element={<UserManagement />} />
```

---

## Step 7: Initialize First Admin

### When deploying for the first time:

1. Go to Firestore Console
2. Create collection: `users`
3. Add first admin:
   ```
   Document ID: {your-google-auth-uid}
   Fields:
   - email: your@email.com
   - name: Your Name
   - role: admin
   - joinedAt: timestamp(now)
   - isActive: true
   ```

4. Find your UID:
   - Sign in to the app at `/login`
   - Open browser console: F12 → Console tab
   - Type: `console.log(JSON.parse(localStorage.getItem('authUser')))`
   - Copy the `uid` field

---

## Step 8: Firestore Security Rules

Update `firestore.rules` to enforce role-based access:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isSignedIn() {
      return request.auth != null;
    }

    function getUserRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }

    function isAdmin() {
      return isSignedIn() && getUserRole() == 'admin';
    }

    function isEditor() {
      return isSignedIn() && getUserRole() in ['editor', 'admin'];
    }

    // Users collection: Only admins can read all, users can read themselves
    match /users/{userId} {
      allow read: if isSignedIn() && (
        request.auth.uid == userId || isAdmin()
      );
      allow write: if isAdmin();
      allow delete: if isAdmin();
    }

    // Articles: Everyone reads, editors write
    match /articles/{document=**} {
      allow read: if true;
      allow write: if isEditor();
      allow delete: if isEditor();
    }

    // Submissions: Authors read own, editors read all
    match /submissions/{document=**} {
      allow read: if isSignedIn() && (
        request.auth.uid == resource.data.authorId || isEditor()
      );
      allow write: if isSignedIn();
      allow delete: if isEditor();
    }
  }
}
```

---

## Step 9: Setup Admins for Your Team

Once the system is live, promote team members to admin:

### To Make Someone Admin:

1. They sign in with their Google account
2. You (existing admin) go to `/admin/users`
3. Find their email
4. Change role dropdown to "Admin"
5. Click Save
6. They now have admin access! ✅

### To Remove Admin Access:

1. Go to `/admin/users`
2. Change their role to "Editor" or "Writer"
3. Click Save
4. Access is revoked immediately ✅

---

## Step 10: Automatic User Creation

When someone signs in for the first time, create a default user document:

Update `src/context/AuthContext.jsx` in the `signIn` function:

```javascript
const signIn = async () => {
  try {
    const result = await signInWithGoogle()
    const user = result.user

    // Check if user document exists
    const userDocRef = doc(db, 'users', user.uid)
    const userDoc = await getDoc(userDocRef)

    // If not, create it with default role
    if (!userDoc.exists()) {
      await setDoc(userDocRef, {
        email: user.email,
        name: user.displayName || 'Unknown',
        role: 'reader', // Default to reader
        joinedAt: serverTimestamp(),
        isActive: true
      })
    }
  } catch (error) {
    console.error('Sign in failed:', error)
    throw error
  }
}
```

---

## Privilege Checklist

When setting up your team:

- [ ] First admin account created in Firestore
- [ ] Admin can access `/admin/users` page
- [ ] Admin can change user roles
- [ ] New users default to "reader" role
- [ ] Editors can see `/editor` dashboard
- [ ] Writers can see `/writer` dashboard
- [ ] Security rules enforce role restrictions
- [ ] Test: Promote someone to admin, verify access
- [ ] Test: Demote admin back to writer, verify access denied

---

## Commands to Add Users via CLI

```bash
# Set environment for Firebase Admin SDK
export GOOGLE_APPLICATION_CREDENTIALS="path/to/serviceAccountKey.json"

# Use Firebase CLI
firebase firestore:delete users/USER_ID --recursive
```

---

## Troubleshooting

### User role not updating

**Solution:**
- Wait 5 seconds for real-time Firestore sync
- Refresh the browser
- Check browser console for errors

### Admin can't access `/admin/users`

**Solution:**
- Check Firestore for their user document
- Verify role is set to "admin"
- Check Firestore security rules are deployed
- Clear browser cache and sign out/back in

### New users can't access editor/writer

**Solution:**
- Admin must manually set their role in User Management page
- Or auto-promote based on email domain

---

**Your role-based system is now fully secure and managed!** 🔐

