import { RequireRole } from '../context/AuthContext'
import { useState, useEffect } from 'react'
import WriterTools from '../components/WriterTools'
import SubmitContent from '../components/SubmitContent'
import GoogleDriveIntegration from '../components/GoogleDriveIntegration'

function WritersDashboard() {
  const [activeTab, setActiveTab] = useState('assignments')
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)

  // Mock assignments data - replace with Google Sheets API integration
  useEffect(() => {
    // Simulate loading assignments from Google Sheets
    setTimeout(() => {
      setAssignments([
        {
          id: 1,
          title: "School Board Meeting Coverage",
          deadline: "2024-01-15",
          status: "In Progress",
          wordCount: 450,
          priority: "High",
          editor: "Sarah Johnson",
          description: "Cover the upcoming school board meeting focusing on budget discussions"
        },
        {
          id: 2,
          title: "Student Council Election Results",
          deadline: "2024-01-20",
          status: "Draft",
          wordCount: 0,
          priority: "Medium",
          editor: "Mike Chen",
          description: "Interview winning candidates and analyze voter turnout"
        },
        {
          id: 3,
          title: "Winter Sports Preview",
          deadline: "2024-01-25",
          status: "Ready to Publish",
          wordCount: 800,
          priority: "Low",
          editor: "Sarah Johnson",
          description: "Preview of basketball and wrestling seasons"
        }
      ])
      setLoading(false)
    }, 1000)
  }, [])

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

  return (
    <RequireRole minRole="writer">
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1>Writer Dashboard</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              className={activeTab === 'assignments' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('assignments')}
            >
              My Assignments
            </button>
            <button 
              className={activeTab === 'drive' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('drive')}
            >
              📁 Google Drive
            </button>
            <button 
              className={activeTab === 'submit' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('submit')}
            >
              Submit Content
            </button>
            <button 
              className={activeTab === 'resources' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('resources')}
            >
              Resources
            </button>
          </div>
        </div>

        {activeTab === 'assignments' && (
          <div>
            <section style={{ marginBottom: 32 }}>
              <h2>My Assignments</h2>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <div>Loading assignments from Google Sheets...</div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 16 }}>
                  {assignments.map(assignment => (
                    <div key={assignment.id} style={{ 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 8, 
                      padding: 16,
                      backgroundColor: 'var(--bg-secondary)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div>
                          <h3 style={{ margin: 0, marginBottom: 4 }}>{assignment.title}</h3>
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
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
                          <span>Word Count: <strong>{assignment.wordCount}</strong></span>
                          <span>Progress: <strong>{Math.round((assignment.wordCount / 500) * 100)}%</strong></span>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="secondary" style={{ fontSize: 12 }}>
                            View in Drive
                          </button>
                          <button className="primary" style={{ fontSize: 12 }}>
                            Open in Sheets
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2>Writer Tools</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                  <h3>Quick Actions</h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <button className="primary">Create New Article</button>
                    <button className="secondary">Upload Images</button>
                    <button className="secondary">View Style Guide</button>
                    <button className="secondary">Contact Editor</button>
                  </div>
                </div>
                
                <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                  <h3>This Week's Stats</h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Articles Submitted:</span>
                      <strong>2</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Total Word Count:</span>
                      <strong>1,250</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>On-Time Rate:</span>
                      <strong>100%</strong>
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
