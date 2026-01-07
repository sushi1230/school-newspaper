import { RequireRole } from '../context/AuthContext'

function EditorWrite() {
  return (
    <RequireRole minRole="editor">
      <main className="main-content">
        <h1>Write Article (Stub)</h1>
        <p>Rich text editor or Google Docs linking will go here.</p>
      </main>
    </RequireRole>
  )
}

export default EditorWrite


