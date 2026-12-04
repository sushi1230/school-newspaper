import { RequireRole, useAuth } from '../context/AuthContext'
import { useState, useEffect, useMemo } from 'react'
import WriterTools from '../components/WriterTools'
import SubmitContent from '../components/SubmitContent'
import GoogleDriveIntegration from '../components/GoogleDriveIntegration'
import googleDocsService from '../services/googleDocsService'
import { getGoogleAccessToken, signInWithGoogle } from '../api/firebase/auth'
import { mockAssignments } from '../mocks'
import { useArticles } from '../hooks/useArticles'
import logger from '../utils/logger'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'

function WritersDashboard() {
  useEffect(() => { document.title = "Writer's Dashboard — The Headlight" }, [])
  const { user } = useAuth()
  const { settings } = useSettings()
  const { addToast } = useToast()
  const { articles, submitArticle } = useArticles()
  const [activeTab, setActiveTab] = useState('assignments')
  const [googleConnected, setGoogleConnected] = useState(!!getGoogleAccessToken())
  const [connectingGoogle, setConnectingGoogle] = useState(false)

  const handleConnectGoogle = async () => {
    setConnectingGoogle(true)
    try {
      await signInWithGoogle()
      setGoogleConnected(!!getGoogleAccessToken())
    } catch (err) {
      logger.error('Google connect failed:', err)
    } finally {
      setConnectingGoogle(false)
    }
  }

  const SHARED_DOC_URL = settings.branding.sharedDocUrl || 'https://docs.google.com/document/d/15LszWz1XxPYknN4zzoJ-ksk0fEeF9Ny4pC8yRP-cKa4/edit'
  const [localUpdates, setLocalUpdates] = useState({})
  const [creatingDocId, setCreatingDocId] = useState(null)

  // Filter Firestore articles to those written by the current user
  const userArticles = useMemo(() => {
    if (!user) return []
    return articles.filter(a =>
      a.authorId === user.uid ||
      a.authorEmail === user.email ||
      a.writers?.includes(user.email) ||
      a.writers?.includes(user.displayName)
    )
  }, [articles, user])

  // Map to assignment shape, apply local in-session overrides, fall back to mocks
  const assignments = useMemo(() => {
    const base = userArticles.length > 0
      ? userArticles.map(a => ({
          id: a.id,
          title: a.title,
          deadline: a.deadline || a.dueDate || '—',
          status: a.status === 'Published' ? 'Published'
                : a.status === 'Submitted' ? 'Submitted'
                : a.status === 'Revision Requested' ? 'In Progress'
                : a.status === 'Draft' ? 'Draft'
                : 'In Progress',
          wordCount: a.wordCount || 0,
          priority: a.priority || 'Medium',
          editor: a.editors?.[0] || '—',
          description: a.excerpt || '',
          docUrl: a.driveDocUrl || a.googleDocLink || null
        }))
      : mockAssignments
    return base.map(a => ({ ...a, ...(localUpdates[a.id] || {}) }))
  }, [userArticles, localUpdates])
  const [docActivity, setDocActivity] = useState({})
  const [loadingActivity, setLoadingActivity] = useState(true)
  const [submitting, setSubmitting] = useState(null)

  const createDoc = async (id) => {
    setCreatingDocId(id)
    const assignment = assignments.find(a => a.id === id)

    try {
      // Create the Google Doc
      const { docId, link } = await googleDocsService.createArticleDoc(assignment.title)

      // Update assignment with doc info
      setLocalUpdates(prev => ({ ...prev, [id]: { ...prev[id], docUrl: link, googleDocId: docId } }))

      // Set up watching for changes
      try {
        await googleDocsService.watchDocument(docId, String(id))
      } catch (err) {
        logger.warn('Failed to watch document:', err)
      }

      setCreatingDocId(null)
    } catch (err) {
      logger.error('Failed to create doc:', err)
      setCreatingDocId(null)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Draft': return '#fbbf24'
      case 'In Progress': return '#3b82f6'
      case 'Ready to Publish': return '#10b981'
      case 'Published': return '#6b7280'
      default: return '#6b7280'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return '#ef4444'
      case 'Medium': return '#f59e0b'
      case 'Low': return '#10b981'
      default: return '#6b7280'
    }
  }

  const handleSubmitArticle = async (articleId) => {
    if (!user?.email) return

    setSubmitting(articleId)
    try {
      await submitArticle(articleId, user.email)
      setLocalUpdates(prev => ({ ...prev, [articleId]: { ...prev[articleId], status: 'Submitted' } }))
      addToast('Article submitted! Your editor will be notified.', 'success')
    } catch (err) {
      logger.error('Failed to submit article:', err)
      addToast('Failed to submit article. Please try again.', 'error')
    } finally {
      setSubmitting(null)
    }
  }

  return (
    <RequireRole minRole="writer">
      <main className="main-content">
        {/* Google connection banner */}
        {!googleConnected && (
          <div style={{
            marginBottom: 16,
            padding: '12px 16px',
            backgroundColor: '#fef3c7',
            border: '1px solid #f59e0b',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap'
          }}>
            <div style={{ fontSize: 14, color: '#92400e' }}>
              <strong>Google not connected.</strong> Sign in with Google to create real Google Docs. Without it, "Create Doc" generates placeholder links that don't work.
            </div>
            <button
              className="primary"
              style={{ fontSize: 13, padding: '6px 14px', whiteSpace: 'nowrap', backgroundColor: '#f59e0b', borderColor: '#f59e0b' }}
              disabled={connectingGoogle}
              onClick={handleConnectGoogle}
            >
              {connectingGoogle ? 'Connecting…' : 'Connect Google Account'}
            </button>
          </div>
        )}
        {googleConnected && (
          <div style={{
            marginBottom: 16,
            padding: '10px 16px',
            backgroundColor: '#d1fae5',
            border: '1px solid #10b981',
            borderRadius: 8,
            fontSize: 13,
            color: '#065f46'
          }}>
            ✓ Google connected — creating real Google Docs in your Drive folder.
          </div>
        )}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ marginBottom: 16 }}>Writer Dashboard</h1>
          <div style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            overflowX: 'auto',
            paddingBottom: 8
          }}>
            <button
              className={activeTab === 'assignments' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('assignments')}
              style={{ whiteSpace: 'nowrap' }}
            >
              My Assignments
            </button>
            <button
              className={activeTab === 'drive' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('drive')}
              style={{ whiteSpace: 'nowrap' }}
            >
              📁 Google Drive
            </button>
            <button
              className={activeTab === 'submit' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('submit')}
              style={{ whiteSpace: 'nowrap' }}
            >
              Submit Content
            </button>
            <button
              className={activeTab === 'shared-doc' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('shared-doc')}
              style={{ whiteSpace: 'nowrap' }}
            >
              📄 Shared Doc
            </button>
            <button
              className={activeTab === 'resources' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('resources')}
              style={{ whiteSpace: 'nowrap' }}
            >
              Resources
            </button>
          </div>
        </div>

        {activeTab === 'assignments' && (
          <div>
            {/* Google Docs Quick Access */}
            <section style={{
              marginBottom: 32,
              padding: 20,
              backgroundColor: 'var(--bg-secondary)',
              border: '2px solid var(--accent-color)',
              borderRadius: 8
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h2 style={{ margin: 0, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    📝 Your Google Docs
                  </h2>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
                    Quick access to all your article documents
                  </p>
                </div>
                <button
                  className="primary"
                  onClick={() => setActiveTab('drive')}
                  style={{ fontSize: 13, padding: '8px 16px', whiteSpace: 'nowrap' }}
                >
                  Manage All Docs →
                </button>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                {assignments.filter(a => a.docUrl).map(assignment => (
                  <div key={assignment.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 6,
                    gap: 12,
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{assignment.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Due: {assignment.deadline} • {assignment.wordCount} words
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <a
                        href={assignment.docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="primary"
                        style={{
                          fontSize: 12,
                          padding: '6px 12px',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          whiteSpace: 'nowrap'
                        }}
                      >
                        📝 Open in Google Docs
                      </a>
                      <span style={{
                        fontSize: 11,
                        padding: '6px 10px',
                        backgroundColor: getStatusColor(assignment.status),
                        color: 'white',
                        borderRadius: 4,
                        fontWeight: 'bold',
                        display: 'inline-flex',
                        alignItems: 'center'
                      }}>
                        {assignment.status}
                      </span>
                    </div>
                  </div>
                ))}
                {assignments.filter(a => a.docUrl).length === 0 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '20px',
                    color: 'var(--text-secondary)',
                    fontSize: 14
                  }}>
                    No Google Docs created yet. Create docs for your assignments below.
                  </div>
                )}
              </div>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2>My Assignments</h2>
              <div style={{ display: 'grid', gap: 16 }}>
                {assignments.map(assignment => (
                    <div key={assignment.id} style={{ 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 8, 
                      padding: 16,
                      backgroundColor: 'var(--bg-secondary)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                            <h3 style={{ margin: 0 }}>{assignment.title}</h3>
                            {assignment.docUrl && (
                              <span style={{
                                fontSize: 11,
                                padding: '2px 6px',
                                backgroundColor: 'var(--success-color)',
                                color: 'white',
                                borderRadius: 4,
                                fontWeight: 'bold',
                                whiteSpace: 'nowrap'
                              }}>
                                📄 Doc Linked
                              </span>
                            )}
                          </div>
                          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
                            Editor: {assignment.editor} • Due: {assignment.deadline}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <span style={{
                            backgroundColor: getStatusColor(assignment.status),
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: 'bold'
                          }}>
                            {assignment.status}
                          </span>
                          <span style={{
                            backgroundColor: getPriorityColor(assignment.priority),
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: 'bold'
                          }}>
                            {assignment.priority}
                          </span>
                        </div>
                      </div>

                      <p style={{ marginBottom: 12, color: 'var(--text-secondary)' }}>
                        {assignment.description}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
                          <span>Word Count: <strong>{assignment.wordCount}</strong></span>
                          <span>Progress: <strong>{Math.round((assignment.wordCount / 500) * 100)}%</strong></span>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {assignment.docUrl ? (
                            <>
                              <a
                                href={assignment.docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="secondary"
                                style={{ fontSize: 12, padding: '6px 12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              >
                                📝 Open Doc
                              </a>
                              {assignment.status === 'Draft' || assignment.status === 'In Progress' ? (
                                <button
                                  className="primary"
                                  style={{ fontSize: 12 }}
                                  disabled={submitting === assignment.id}
                                  onClick={() => handleSubmitArticle(assignment.id)}
                                >
                                  {submitting === assignment.id ? 'Submitting…' : '✅ Submit for Review'}
                                </button>
                              ) : assignment.status === 'Submitted' ? (
                                <span style={{
                                  fontSize: 11,
                                  padding: '6px 12px',
                                  backgroundColor: '#3b82f6',
                                  color: 'white',
                                  borderRadius: 4,
                                  fontWeight: 'bold',
                                  display: 'inline-flex',
                                  alignItems: 'center'
                                }}>
                                  ⏳ Under Review
                                </span>
                              ) : null}
                            </>
                          ) : (
                            <button
                              className="secondary"
                              style={{ fontSize: 12 }}
                              disabled={creatingDocId === assignment.id}
                              onClick={() => createDoc(assignment.id)}
                            >
                              {creatingDocId === assignment.id ? 'Creating…' : '📝 Create Doc'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            </section>

            <section style={{ marginBottom: 32 }}>
              <h2>Recent Activity</h2>
              <div style={{
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                padding: 16,
                backgroundColor: 'var(--bg-secondary)'
              }}>
                <div style={{ display: 'grid', gap: 12 }}>
                  {assignments.filter(a => a.docUrl).slice(0, 3).map(assignment => (
                    <div key={assignment.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      backgroundColor: 'var(--bg-primary)',
                      borderRadius: 6,
                      border: '1px solid var(--border-color)'
                    }}>
                      <div style={{ fontSize: 24 }}>📝</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>
                          {assignment.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {assignment.wordCount > 0
                            ? `Last edited • ${assignment.wordCount} words`
                            : 'No edits yet'}
                        </div>
                      </div>
                      <a
                        href={assignment.docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="secondary"
                        style={{
                          fontSize: 12,
                          padding: '6px 12px',
                          textDecoration: 'none',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Open →
                      </a>
                    </div>
                  ))}
                  {assignments.filter(a => a.docUrl).length === 0 && (
                    <div style={{
                      textAlign: 'center',
                      padding: 20,
                      color: 'var(--text-secondary)',
                      fontSize: 14
                    }}>
                      No recent activity. Start working on your assignments!
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section>
              <h2>Writer Tools</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                  <h3>Quick Actions</h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <button className="primary" onClick={() => setActiveTab('drive')}>📝 New Google Doc</button>
                    <button className="secondary">Upload Images</button>
                    <button className="secondary">View Style Guide</button>
                    <button className="secondary">Contact Editor</button>
                  </div>
                </div>

                <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                  <h3>My Stats</h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Total Articles:</span>
                      <strong>{assignments.length}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Submitted / Published:</span>
                      <strong>{assignments.filter(a => a.status === 'Submitted' || a.status === 'Published').length}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Total Word Count:</span>
                      <strong>{assignments.reduce((sum, a) => sum + (a.wordCount || 0), 0).toLocaleString()}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'drive' && (
          <div>
            <h2>📁 Google Drive Integration</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              Access and manage files in "The Headlight Website 25-26" shared folder.
            </p>
            <GoogleDriveIntegration />
          </div>
        )}

        {activeTab === 'submit' && (
          <div>
            <h2>Submit Content</h2>
            <SubmitContent />
          </div>
        )}

        {activeTab === 'shared-doc' && (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 style={{ margin: 0, marginBottom: 4 }}>📄 Shared Writing Document</h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
                  The shared doc for all writers. Use this for collaborative notes, drafts, and style guides.
                </p>
              </div>
              {SHARED_DOC_URL && (
                <a
                  href={SHARED_DOC_URL.replace('pub?embedded=true', 'edit')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="primary"
                  style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
                >
                  Open in Google Docs ↗
                </a>
              )}
            </div>
            {!SHARED_DOC_URL ? (
              <div style={{
                border: '2px dashed var(--border-color)',
                borderRadius: 12,
                padding: 48,
                textAlign: 'center',
                color: 'var(--text-secondary)',
                background: 'var(--off-white)'
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
                <h3 style={{ marginBottom: 8, color: 'var(--charcoal)' }}>No document linked yet</h3>
                <p style={{ fontSize: 14, maxWidth: 400, margin: '0 auto' }}>
                  Create a Google Doc, go to <strong>File → Share → Publish to web</strong>, then paste the link to embed it here.
                </p>
              </div>
            ) : (
              <div style={{ overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                <div style={{ padding: '8px 16px', backgroundColor: 'var(--off-white)', fontSize: 12, color: 'var(--charcoal-light)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Editing live — all writers see changes in real time.</span>
                  <span style={{ color: 'var(--forest-medium)', fontWeight: 600 }}>Docs → Tools → Notification settings to get emailed when edits happen</span>
                </div>
                <iframe
                  src={`${SHARED_DOC_URL.replace(/[?&]usp=[^&]*/g, '').replace(/\/edit$/, '')}/edit?embedded=true&rm=minimal`}
                  width="100%"
                  height="720"
                  frameBorder="0"
                  title="Shared Writing Document"
                  style={{ display: 'block' }}
                  allow="clipboard-read; clipboard-write"
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div>
            <h2>Writer Resources</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Google Drive Resources</h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button className="secondary">Style Guide</button>
                  <button className="secondary">Photo Library</button>
                  <button className="secondary">Templates</button>
                  <button className="secondary">Research Materials</button>
                </div>
              </div>
              
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Google Sheets Tracking</h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button className="secondary">Assignment Tracker</button>
                  <button className="secondary">Deadline Calendar</button>
                  <button className="secondary">Progress Reports</button>
                  <button className="secondary">Editor Feedback</button>
                </div>
              </div>
              
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Roles & Responsibilities</h3>
                <div style={{ fontSize: 14, lineHeight: 1.6 }}>
                  <h4>Writers:</h4>
                  <ul style={{ margin: 8, paddingLeft: 20 }}>
                    <li>Submit articles by deadline</li>
                    <li>Follow style guide</li>
                    <li>Update progress in Sheets</li>
                    <li>Respond to editor feedback</li>
                  </ul>
                  
                  <h4>Editors:</h4>
                  <ul style={{ margin: 8, paddingLeft: 20 }}>
                    <li>Review and approve submissions</li>
                    <li>Provide feedback to writers</li>
                    <li>Manage publication schedule</li>
                    <li>Maintain quality standards</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </RequireRole>
  )
}

export default WritersDashboard
