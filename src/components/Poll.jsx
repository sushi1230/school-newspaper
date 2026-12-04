import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const STORAGE_KEY = 'school-newspaper-poll'

function loadPoll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function savePoll(poll) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(poll))
  } catch {
    // ignore
  }
}

const defaultPoll = {
  question: 'What story should we cover next?',
  options: [
    { text: 'Sports championship', votes: 0 },
    { text: 'New clubs on campus', votes: 0 },
    { text: 'Lunch menu changes', votes: 0 },
  ],
  votedIndex: null,
  lastUpdatedAt: Date.now(),
}

function Poll() {
  const { role } = useAuth()
  const canEdit = role === 'editor' || role === 'admin'
  const [poll, setPoll] = useState(() => loadPoll() || defaultPoll)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    savePoll(poll)
  }, [poll])

  const totalVotes = useMemo(
    () => poll.options.reduce((sum, o) => sum + (o.votes || 0), 0),
    [poll.options]
  )

  function handleVote(index) {
    if (poll.votedIndex !== null) return
    const next = {
      ...poll,
      options: poll.options.map((o, i) => i === index ? { ...o, votes: (o.votes || 0) + 1 } : o),
      votedIndex: index,
      lastUpdatedAt: Date.now(),
    }
    setPoll(next)
  }

  function addOption() {
    setPoll({
      ...poll,
      options: [...poll.options, { text: '', votes: 0 }],
    })
  }

  function removeOption(i) {
    setPoll({
      ...poll,
      options: poll.options.filter((_, idx) => idx !== i),
    })
  }

  function updateOption(i, text) {
    setPoll({
      ...poll,
      options: poll.options.map((o, idx) => idx === i ? { ...o, text } : o),
    })
  }

  function resetVotes() {
    setPoll({
      ...poll,
      options: poll.options.map(o => ({ ...o, votes: 0 })),
      votedIndex: null,
      lastUpdatedAt: Date.now(),
    })
  }

  function loadDefaults() {
    setPoll(defaultPoll)
  }

  return (
    <section className="poll" role="region" aria-label="Community poll">
      <div className="section-header">
        <h2 className="section-title">Poll</h2>
        {canEdit && (
          <div>
            <button
              className="secondary"
              onClick={() => setIsEditing(v => !v)}
              aria-label={isEditing ? 'Close poll editor' : 'Edit poll'}
            >
              {isEditing ? 'Close Editor' : 'Edit Poll'}
            </button>
          </div>
        )}
      </div>

      {isEditing && canEdit && (
        <div className="poll-editor">
          <label>
            <span>Question</span>
            <input
              type="text"
              value={poll.question}
              onChange={(e) => setPoll({ ...poll, question: e.target.value })}
              placeholder="Enter poll question"
              aria-label="Poll question"
            />
          </label>
          <div className="options">
            {poll.options.map((opt, i) => (
              <div key={i} className="option-row">
                <input
                  type="text"
                  value={opt.text}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  aria-label={`Poll option ${i + 1}`}
                />
                <button
                  className="danger"
                  onClick={() => removeOption(i)}
                  aria-label={`Remove option ${i + 1}`}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={addOption}
              aria-label="Add new poll option"
            >
              Add Option
            </button>
          </div>
          <div className="editor-actions">
            <button
              className="secondary"
              onClick={resetVotes}
              aria-label="Reset all votes to zero"
            >
              Reset Votes
            </button>
            <button
              className="secondary"
              onClick={loadDefaults}
              aria-label="Load default poll options"
            >
              Load Defaults
            </button>
          </div>
        </div>
      )}

      <div className="poll-question" role="heading" aria-level="3">{poll.question}</div>
      <ul className="poll-options" role="group" aria-label="Poll options">
        {poll.options.map((opt, i) => {
          const count = opt.votes || 0
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
          const isVoted = poll.votedIndex === i
          const optionText = opt.text || `Option ${i + 1}`
          return (
            <li key={i} className={`poll-option ${isVoted ? 'voted' : ''}`}>
              <button
                disabled={poll.votedIndex !== null}
                onClick={() => handleVote(i)}
                aria-label={`Vote for ${optionText}. Currently has ${count} votes (${pct}%)`}
                aria-pressed={isVoted}
              >
                {optionText}
              </button>
              <div className="bar" role="img" aria-label={`${pct}% of votes`}>
                <div className="fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="meta">{count} votes ({pct}%)</div>
            </li>
          )
        })}
      </ul>
      <div className="poll-footer">
        {totalVotes} total vote{totalVotes === 1 ? '' : 's'}
      </div>
    </section>
  )
}

export default Poll
