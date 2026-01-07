import { RequireRole } from '../context/AuthContext'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../data/mockArticles'
import ArticleAdmin from '../components/ArticleAdmin'
import GoogleDriveIntegration from '../components/GoogleDriveIntegration'
import StickerManager from '../components/StickerManager'
import WorkflowManager from '../components/WorkflowManager'
import StaffManager from '../components/StaffManager'

function EditorialDashboard() {
  const [activeTab, setActiveTab] = useState('articles')
  const [submissions, setSubmissions] = useState([])
  const [publishedArticles, setPublishedArticles] = useState([])
  const [loading, setLoading] = useState(true)

  // Mock data - replace with Firebase/database integration
  useEffect(() => {
    setTimeout(() => {
      setSubmissions([
        {
          id: 'sub-1',
          title: "New Student Council Initiatives",
          author: "Emma Rodriguez",
          submittedDate: "2024-01-10",
          status: "submitted",
          wordCount: 650,
          category: "Student Life",
          excerpt: "The student council has announced several new initiatives for the spring semester..."
        },
        {
          id: 'sub-2',
          title: "Science Fair Winners Announced",
          author: "David Kim",
          submittedDate: "2024-01-12",
          status: "under_review",
          wordCount: 480,
          category: "Academics",
          excerpt: "This year's science fair showcased innovative projects from students across all grade levels..."
        },
        {
          id: 'sub-3',
          title: "Basketball Team Advances to Finals",
          author: "Maria Santos",
          submittedDate: "2024-01-14",
          status: "approved",
          wordCount: 720,
          category: "Sports",
          excerpt: "The varsity basketball team secured their spot in the regional finals with a thrilling victory..."
        }
      ])
      
      setPublishedArticles(articles.filter(a => a.status === 'published'))
      setLoading(false)
    }, 1000)
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return '#3b82f6'
      case 'under_review': return '#f59e0b'
      case 'approved': return '#10b981'
      case 'published': return '#6b7280'
      case 'rejected': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const handlePublish = (submissionId) => {
    setSubmissions(prev => prev.map(sub => 
      sub.id === submissionId 
        ? { ...sub, status: 'published' }
        : sub
    ))
    // In real implementation, this would update the database
  }

  const handleReject = (submissionId) => {
    setSubmissions(prev => prev.map(sub => 
      sub.id === submissionId 
        ? { ...sub, status: 'rejected' }
        : sub
    ))
  }

  return (
    <RequireRole minRole="editor">
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1>Editorial Dashboard</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              className={activeTab === 'articles' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('articles')}
            >
              Article Management
            </button>
            <button 
              className={activeTab === 'videos' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('videos')}
            >
              Video Management
            </button>
            <button 
              className={activeTab === 'layout' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('layout')}
            >
              Layout Customizer
            </button>
            <button 
              className={activeTab === 'writers' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('writers')}
            >
              Writer Tracker
            </button>
            <button
              className={activeTab === 'drive' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('drive')}
            >
              📁 Google Drive
            </button>
            <button
              className={activeTab === 'stickers' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('stickers')}
            >
              ✨ Stickers
            </button>
            <button
              className={activeTab === 'workflow' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('workflow')}
            >
              🔄 Workflow
            </button>
            <button
              className={activeTab === 'staff' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('staff')}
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
                            By {submission.author} • {submission.category} • {submission.submittedDate}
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
                            {submission.status.replace('_', ' ').toUpperCase()}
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
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link to={`/article/${submission.id}`} className="secondary" style={{ fontSize: 12 }}>
                            Preview
                          </Link>
                          <button className="secondary" style={{ fontSize: 12 }}>
                            Edit Metadata
                          </button>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {submission.status === 'submitted' && (
                            <>
                              <button 
                                className="danger" 
                                style={{ fontSize: 12 }}
                                onClick={() => handleReject(submission.id)}
                              >
                                Reject
                              </button>
                              <button 
                                className="primary" 
                                style={{ fontSize: 12 }}
                                onClick={() => handlePublish(submission.id)}
                              >
                                Publish
                              </button>
                            </>
                          )}
                          {submission.status === 'under_review' && (
                            <button 
                              className="primary" 
                              style={{ fontSize: 12 }}
                              onClick={() => handlePublish(submission.id)}
                            >
                              Approve & Publish
                            </button>
                          )}
                          {submission.status === 'published' && (
                            <span style={{ color: 'var(--success-color)', fontSize: 12, fontWeight: 'bold' }}>
                              ✓ Published
                            </span>
                          )}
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
                        {article.category} • Published {article.publishedDate}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="secondary" style={{ fontSize: 12 }}>
                        Edit
                      </button>
                      <button className="danger" style={{ fontSize: 12 }}>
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
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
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
      </main>
    </RequireRole>
  )
}

export default EditorialDashboard


