import { useEffect, useMemo, useState } from 'react'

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
    <section className="poll">
      <div className="section-header">
        <h2 className="section-title">Poll</h2>
        <div>
          <button className="secondary" onClick={() => setIsEditing(v => !v)}>{isEditing ? 'Close Editor' : 'Edit Poll'}</button>
        </div>
      </div>

      {isEditing && (
        <div className="poll-editor">
          <label>
            <span>Question</span>
            <input
              type="text"
              value={poll.question}
              onChange={(e) => setPoll({ ...poll, question: e.target.value })}
              placeholder="Enter poll question"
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
                />
                <button className="danger" onClick={() => removeOption(i)}>Remove</button>
              </div>
            ))}
            <button onClick={addOption}>Add Option</button>
          </div>
          <div className="editor-actions">
            <button className="secondary" onClick={resetVotes}>Reset Votes</button>
            <button className="secondary" onClick={loadDefaults}>Load Defaults</button>
          </div>
        </div>
      )}

      <div className="poll-question">{poll.question}</div>
      <ul className="poll-options">
        {poll.options.map((opt, i) => {
          const count = opt.votes || 0
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
          const isVoted = poll.votedIndex === i
          return (
            <li key={i} className={`poll-option ${isVoted ? 'voted' : ''}`}>
              <button disabled={poll.votedIndex !== null} onClick={() => handleVote(i)}>
                {opt.text || `Option ${i + 1}`}
              </button>
              <div className="bar">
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
