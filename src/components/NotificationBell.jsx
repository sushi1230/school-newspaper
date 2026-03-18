import { useState, useRef, useEffect } from 'react'
import { useNotifications } from '../context/NotificationContext'
import { useNavigate } from 'react-router-dom'
import { formatRelativeTime } from '../utils/timestamp'

function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id)

    // Navigate based on notification type
    if (notification.type === 'doc_edit' && notification.articleId) {
      navigate(`/articles/${notification.articleId}`)
    } else if (notification.docUrl) {
      window.open(notification.docUrl, '_blank')
    }

    setIsOpen(false)
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'doc_edit': return '📝'
      case 'doc_comment': return '💬'
      case 'assignment': return '📋'
      case 'deadline': return '⏰'
      default: return '🔔'
    }
  }

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: 20,
          padding: 8,
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: 4,
            right: 4,
            backgroundColor: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            width: 18,
            height: 18,
            fontSize: 11,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid var(--bg-primary)'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          right: 0,
          width: 380,
          maxWidth: '90vw',
          maxHeight: 500,
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Header */}
          <div style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-primary)'
          }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-color)',
                  cursor: 'pointer',
                  fontSize: 13,
                  padding: '4px 8px',
                  fontWeight: 500
                }}
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications list */}
          <div style={{
            overflowY: 'auto',
            maxHeight: 440,
            flexGrow: 1
          }}>
            {notifications.length === 0 ? (
              <div style={{
                padding: 32,
                textAlign: 'center',
                color: 'var(--text-secondary)',
                fontSize: 14
              }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                <p style={{ margin: 0 }}>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    backgroundColor: notif.read ? 'transparent' : 'rgba(59, 130, 246, 0.05)',
                    transition: 'background-color 0.2s',
                    ':hover': {
                      backgroundColor: 'var(--bg-primary)'
                    }
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = notif.read ? 'transparent' : 'rgba(59, 130, 246, 0.05)'}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ fontSize: 20, flexShrink: 0 }}>
                      {getNotificationIcon(notif.type)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 14,
                        fontWeight: notif.read ? 'normal' : '600',
                        marginBottom: 4,
                        color: 'var(--text-primary)'
                      }}>
                        {notif.title}
                      </div>
                      <div style={{
                        fontSize: 13,
                        color: 'var(--text-secondary)',
                        marginBottom: 6,
                        lineHeight: 1.4
                      }}>
                        {notif.message}
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        fontWeight: 500
                      }}>
                        {formatRelativeTime(notif.createdAt)}
                      </div>
                    </div>
                    {!notif.read && (
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: '#3b82f6',
                        flexShrink: 0,
                        marginTop: 4
                      }} />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
