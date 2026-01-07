import { RequireRole } from '../context/AuthContext'

function EditorProductivity() {
  return (
    <RequireRole minRole="editor">
      <main className="main-content">
        <h1>Productivity (Stub)</h1>
        <ul>
          <li>Articles submitted: 0</li>
          <li>Weekly word count: 0</li>
          <li>Revision average: N/A</li>
        </ul>
      </main>
    </RequireRole>
  )
}

export default EditorProductivity


