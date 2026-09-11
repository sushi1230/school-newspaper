import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import logger from '../utils/logger'

const WORKFLOW_DOC = 'settings'
const WORKFLOW_ID = 'workflow'

function WorkflowManager() {
  const [steps, setSteps] = useState([
    'Draft',
    'In Progress',
    'Editing',
    'Ready to Publish',
    'Published'
  ])
  const [newStepName, setNewStepName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [draggedStep, setDraggedStep] = useState(null)

  // Load workflow steps from Firestore
  useEffect(() => {
    loadWorkflowSteps()
  }, [])

  async function loadWorkflowSteps() {
    if (!db) {
      setLoading(false)
      return
    }

    try {
      const docRef = doc(db, WORKFLOW_DOC, WORKFLOW_ID)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists() && docSnap.data().steps) {
        setSteps(docSnap.data().steps)
      }
      setLoading(false)
    } catch (err) {
      logger.error('Failed to load workflow steps:', err)
      setLoading(false)
    }
  }

  async function saveSteps(newSteps) {
    if (!db) {
      setSteps(newSteps)
      return
    }

    setSaving(true)
    try {
      await setDoc(doc(db, WORKFLOW_DOC, WORKFLOW_ID), {
        steps: newSteps,
        updatedAt: new Date()
      }, { merge: true })
      setSteps(newSteps)
    } catch (err) {
      logger.error('Failed to save workflow steps:', err)
    } finally {
      setSaving(false)
    }
  }

  function addStep() {
    if (!newStepName.trim()) return

    const newSteps = [...steps, newStepName.trim()]
    saveSteps(newSteps)
    setNewStepName('')
  }

  function removeStep(index) {
    const newSteps = steps.filter((_, i) => i !== index)
    saveSteps(newSteps)
  }

  function handleDragStart(step) {
    setDraggedStep(step)
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  function handleDrop(targetIndex) {
    if (!draggedStep) return

    const dragIndex = steps.indexOf(draggedStep)
    if (dragIndex === targetIndex) {
      setDraggedStep(null)
      return
    }

    const newSteps = [...steps]
    newSteps.splice(dragIndex, 1)
    newSteps.splice(targetIndex, 0, draggedStep)
    saveSteps(newSteps)
    setDraggedStep(null)
  }

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>Loading workflow steps...</div>
  }

  return (
    <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
      <h3>Workflow Steps</h3>

      {/* Add New Step */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          placeholder="New workflow step (e.g., 'Second Review')"
          value={newStepName}
          onChange={(e) => setNewStepName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addStep()}
          style={{ flex: 1 }}
        />
        <button
          onClick={addStep}
          disabled={saving || !newStepName.trim()}
          className="primary"
        >
          Add Step
        </button>
      </div>

      {/* Steps List */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 6, overflow: 'hidden' }}>
        {steps.length === 0 ? (
          <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-secondary)' }}>
            No workflow steps. Add one above!
          </div>
        ) : (
          steps.map((step, index) => (
            <div
              key={index}
              draggable
              onDragStart={() => handleDragStart(step)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(index)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                borderBottom: index < steps.length - 1 ? '1px solid var(--border-color)' : 'none',
                backgroundColor: draggedStep === step ? 'var(--bg-secondary)' : 'transparent',
                cursor: 'grab',
                transition: 'background-color 0.2s',
                opacity: draggedStep === step ? 0.6 : 1
              }}
            >
              <span style={{ color: 'var(--text-secondary)', fontSize: '1.2em', cursor: 'grab' }}>⋮⋮</span>
              <span style={{ fontWeight: 'bold', flex: 1 }}>
                {index + 1}. {step}
              </span>
              {steps.length > 1 && (
                <button
                  onClick={() => removeStep(index)}
                  className="danger"
                  style={{ fontSize: '0.85em', padding: '4px 8px' }}
                >
                  Remove
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: 12, fontSize: '0.85em', color: 'var(--text-secondary)' }}>
        <p>📝 Drag to reorder steps. You can have as many steps as you need!</p>
        <p>💡 Tip: Common workflows have 3-5 steps. Example: Draft → Review → Editing → Ready → Published</p>
      </div>
    </div>
  )
}

export default WorkflowManager
