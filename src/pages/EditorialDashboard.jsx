import { RequireRole, useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../mocks'
import ArticleAdmin from '../components/ArticleAdmin'
import GoogleDriveIntegration from '../components/GoogleDriveIntegration'
import StickerManager from '../components/StickerManager'
import WorkflowManager from '../components/WorkflowManager'
import StaffManager from '../components/StaffManager'
import { useArticles } from '../hooks/useArticles'
import { formatDate } from '../utils/timestamp'
import logger from '../utils/logger'

function EditorialDashboard() {
  useEffect(() => { document.title = 'Editorial Dashboard — The Headlight' }, [])
  const { user } = useAuth()
  const { addToast } = useToast()
  const { articles: firestoreArticles, approveArticle, rejectArticle, setStatus } = useArticles()
  const [activeTab, setActiveTab] = useState('articles')
  const [submissions, setSubmissions] = useState([])
  const [publishedArticles, setPublishedArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectDialog, setShowRejectDialog] = useState(null)

  // Load articles from Firestore
  useEffect(() => {
    setSubmissions(firestoreArticles.filter(a => a.status !== 'Published'))
    setPublishedArticles(firestoreArticles.filter(a => a.status === 'Published'))
    setLoading(false)
  }, [firestoreArticles])

  const getStatusColor = (status) => {
    switch (status) {
      case 'Submitted': return '#3b82f6'
      case 'In Progress': return '#f59e0b'
      case 'Draft': return '#8b5cf6'
      case 'Published': return '#10b981'
      case 'Revision Requested': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const handlePublish = async (submissionId) => {
    if (!user?.email) return

    setProcessing(submissionId)
    try {
      await approveArticle(submissionId, user.email)
      // Update is handled by Firestore real-time listener
      addToast('Article approved and published! Writer has been notified.', 'success')
    } catch (err) {
      logger.error('Failed to approve article:', err)
      addToast('Failed to approve article. Please try again.', 'error')
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (submissionId) => {
    if (!user?.email) return

    setProcessing(submissionId)
    try {
      await rejectArticle(submissionId, user.email, rejectionReason)
      setShowRejectDialog(null)
      setRejectionReason('')
      addToast('Article sent back for revisions. Writer has been notified.', 'success')
    } catch (err) {
      logger.error('Failed to reject article:', err)
      addToast('Failed to reject article. Please try again.', 'error')
    } finally {
      setProcessing(null)
    }
  }

  return (
    <RequireRole minRole="editor">
      <main className="main-content">
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ marginBottom: 16 }}>Editorial Dashboard</h1>
          <div style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            overflowX: 'auto',
            paddingBottom: 8
          }}>
            <button
              className={activeTab === 'articles' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('articles')}
              style={{ whiteSpace: 'nowrap' }}
            >
              Article Management
            </button>
            <button
              className={activeTab === 'videos' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('videos')}
              style={{ whiteSpace: 'nowrap' }}
            >
              Video Management
            </button>
            <button
              className={activeTab === 'layout' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('layout')}
              style={{ whiteSpace: 'nowrap' }}
            >
              Layout Customizer
            </button>
            <button
              className={activeTab === 'writers' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('writers')}
              style={{ whiteSpace: 'nowrap' }}
            >
              Writer Tracker
            </button>
            <button
              className={activeTab === 'drive' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('drive')}
              style={{ whiteSpace: 'nowrap' }}
            >
              📁 Google Drive
            </button>
            <button
              className={activeTab === 'stickers' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('stickers')}
              style={{ whiteSpace: 'nowrap' }}
            >
              ✨ Stickers
            </button>
            <button
              className={activeTab === 'workflow' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('workflow')}
              style={{ whiteSpace: 'nowrap' }}
            >
              🔄 Workflow
            </button>
            <button
              className={activeTab === 'staff' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('staff')}
              style={{ whiteSpace: 'nowrap' }}
            >
              👥 Staff
            </button>
          </div>
        </div>

        {activeTab === 'articles' && (
          <div>
            <section style={{ marginBottom: 32 }}>
              <h2>Article Management</h2>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <div>Loading submissions...</div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 16 }}>
                  {submissions.map(submission => (
                    <div key={submission.id} style={{ 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 8, 
                      padding: 16,
                      backgroundColor: 'var(--bg-secondary)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ margin: 0, marginBottom: 4 }}>{submission.title}</h3>
                          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
                            By {(submission.writers || submission.authors || []).join(', ') || submission.authorEmail || 'Unknown'} • {submission.category} • {formatDate(submission.submittedAt || submission.createdAt)}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ 
                            backgroundColor: getStatusColor(submission.status),
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: 'bold'
                          }}>
                            {(submission.status || 'Draft').replace('_', ' ').toUpperCase()}
                          </span>
                          <span style={{ fontSize: 14 }}>
                            {submission.wordCount} words
                          </span>
                        </div>
                      </div>
                      
                      <p style={{ marginBottom: 12, color: 'var(--text-secondary)' }}>
                        {submission.excerpt}
                      </p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <Link to={`/editor/write?id=${submission.id}`} className="secondary" style={{ fontSize: 12 }}>
                            Edit
                          </Link>
                          <Link to={`/article/${submission.id}`} className="secondary" style={{ fontSize: 12 }}>
                            Preview
                          </Link>
                          {(submission.googleDocLink || submission.driveDocUrl) && (
                            <a
                              href={submission.googleDocLink || submission.driveDocUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="secondary"
                              style={{ fontSize: 12, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            >
                              📝 Open Google Doc
                            </a>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="danger"
                            style={{ fontSize: 12 }}
                            disabled={processing === submission.id}
                            onClick={() => {
                              setShowRejectDialog(submission.id)
                              setRejectionReason('')
                            }}
                          >
                            Request Revision
                          </button>
                          <button
                            className="primary"
                            style={{ fontSize: 12 }}
                            disabled={processing === submission.id}
                            onClick={() => handlePublish(submission.id)}
                          >
                            {processing === submission.id ? 'Publishing…' : '✅ Publish'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2>Published Articles</h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {publishedArticles.map(article => (
                  <div key={article.id} style={{ 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 6, 
                    padding: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <Link to={`/article/${article.id}`} style={{ fontWeight: 'bold' }}>
                        {article.title}
                      </Link>
                      <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
                        {article.category} • Published {article.date || article.publishedDate || formatDate(article.publishedAt)}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {(article.googleDocLink || article.driveDocUrl) && (
                        <a
                          href={article.googleDocLink || article.driveDocUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="secondary"
                          style={{ fontSize: 12, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          📝 Doc
                        </a>
                      )}
                      <button
                        className="danger"
                        style={{ fontSize: 12 }}
                        onClick={() => setStatus(article.id, 'Draft')}
                      >
                        Unpublish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'videos' && (
          <div>
            <h2>Video Management</h2>
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Upload New Video</h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  <input type="text" placeholder="Video Title" />
                  <input type="url" placeholder="YouTube/Vimeo URL" />
                  <select>
                    <option>Featured</option>
                    <option>Interviews</option>
                    <option>Sports</option>
                    <option>Events</option>
                  </select>
                  <button className="primary">Add Video</button>
                </div>
              </div>
              
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Video Library</h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Manage embedded videos and push them to different sections of the site.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'layout' && (
          <div>
            <h2>Layout Customizer</h2>
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Homepage Sections</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Drag and drop to rearrange sections on the homepage.
                </p>
                <div style={{ display: 'grid', gap: 8 }}>
                  {['Featured Article', 'Latest Articles', 'Popular Stories', 'Polls', 'Donation Box'].map((section, index) => (
                    <div key={section} style={{ 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 4, 
                      padding: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)'
                    }}>
                      <span>{section}</span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="secondary" style={{ fontSize: 12 }}>
                          ↑
                        </button>
                        <button className="secondary" style={{ fontSize: 12 }}>
                          ↓
                        </button>
                        <button className="secondary" style={{ fontSize: 12 }}>
                          Hide
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="primary" style={{ marginTop: 16 }}>
                  Save Layout
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'writers' && (
          <div>
            <h2>Writer Tracker</h2>
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Productivity Overview</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
                  <div style={{ textAlign: 'center', padding: 16, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--primary-color)' }}>12</div>
                    <div>Articles Submitted</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: 16, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--success-color)' }}>8</div>
                    <div>Articles Published</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: 16, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--warning-color)' }}>3</div>
                    <div>Under Review</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: 16, backgroundColor: 'var(--bg-secondary)', borderRadius: 8 }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--text-secondary)' }}>95%</div>
                    <div>On-Time Rate</div>
                  </div>
                </div>
              </div>
              
              <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <h3>Writer Performance</h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Syncs with Google Sheets data for real-time tracking of assignments, deadlines, and progress.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'drive' && (
          <div>
            <h2>📁 Google Drive Management</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              Manage shared resources, review submissions, and coordinate with writers in "The Headlight Website 25-26" folder.
            </p>
            <GoogleDriveIntegration />
          </div>
        )}

        {activeTab === 'stickers' && (
          <div>
            <h2>✨ Sticker Management</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              Upload and manage decorative stickers for seasonal themes and special events.
            </p>
            <StickerManager />
          </div>
        )}

        {activeTab === 'workflow' && (
          <div>
            <h2>🔄 Workflow Management</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              Customize your article workflow steps. Default: Draft → In Progress → Editing → Ready to Publish → Published
            </p>
            <WorkflowManager />
          </div>
        )}

        {activeTab === 'staff' && (
          <div>
            <h2>👥 Staff Management</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              Manage your journalism team members and their editorial roles. Assign multiple roles to each person.
            </p>
            <StaffManager />
          </div>
        )}

        {/* Rejection Dialog */}
        {showRejectDialog && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20
          }}>
            <div style={{
              backgroundColor: 'var(--bg-primary)',
              borderRadius: 8,
              padding: 24,
              maxWidth: 500,
              width: '100%',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
            }}>
              <h3 style={{ marginTop: 0 }}>Request Revision</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                Provide feedback to help the writer improve their article:
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Example: Please add more sources, expand the third paragraph, and check grammar..."
                style={{
                  width: '100%',
                  minHeight: 120,
                  padding: 12,
                  borderRadius: 4,
                  border: '1px solid var(--border-color)',
                  fontSize: 14,
                  fontFamily: 'inherit',
                  marginBottom: 16,
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)'
                }}
              />
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                  className="secondary"
                  onClick={() => {
                    setShowRejectDialog(null)
                    setRejectionReason('')
                  }}
                  disabled={processing === showRejectDialog}
                >
                  Cancel
                </button>
                <button
                  className="danger"
                  onClick={() => handleReject(showRejectDialog)}
                  disabled={processing === showRejectDialog}
                >
                  {processing === showRejectDialog ? 'Sending…' : 'Send Back for Revision'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </RequireRole>
  )
}

export default EditorialDashboard


