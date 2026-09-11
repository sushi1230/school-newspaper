import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { db } from '../firebase'
import { collection, query, where, onSnapshot, orderBy, limit, doc, updateDoc } from 'firebase/firestore'
import logger from '../utils/logger'

const NotificationContext = createContext()

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider')
  }
  return context
}

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Listen for real-time notifications from Firestore
  useEffect(() => {
    if (!user?.email || !db) {
      setNotifications([])
      setUnreadCount(0)
      return
    }

    // Query notifications for this user
    const notificationsRef = collection(db, 'notifications')
    const q = query(
      notificationsRef,
      where('recipientEmail', '==', user.email),
      orderBy('createdAt', 'desc'),
      limit(50)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = []
      let unread = 0

      snapshot.forEach((doc) => {
        const data = doc.data()
        notifs.push({ id: doc.id, ...data })
        if (!data.read) unread++
      })

      setNotifications(notifs)
      setUnreadCount(unread)
    }, (error) => {
      logger.error('Error fetching notifications:', error)
    })

    return () => unsubscribe()
  }, [user?.email])

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    if (!db) return
    try {
      const notifRef = doc(db, 'notifications', notificationId)
      await updateDoc(notifRef, { read: true })
    } catch (error) {
      logger.error('Error marking notification as read:', error)
    }
  }

  // Mark all notifications as read
  const markAllAsRead = async () => {
    if (!db) return
    try {
      const unreadNotifs = notifications.filter(n => !n.read)
      const promises = unreadNotifs.map(n =>
        updateDoc(doc(db, 'notifications', n.id), { read: true })
      )
      await Promise.all(promises)
    } catch (error) {
      logger.error('Error marking all as read:', error)
    }
  }

  // Add a local notification (for immediate feedback before Firestore update)
  const addLocalNotification = (notification) => {
    const newNotif = {
      id: `local-${Date.now()}`,
      ...notification,
      createdAt: new Date(),
      read: false
    }
    setNotifications(prev => [newNotif, ...prev])
    setUnreadCount(prev => prev + 1)
  }

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addLocalNotification
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}
