import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { doc, getDoc } from 'firebase/firestore'

function DonationBox() {
  const [config, setConfig] = useState({
    message: 'The Headlight is student-run and reader-supported. Your contribution helps us cover printing, equipment, and events.',
    link: '',
    buttonText: 'Support The Headlight',
    enabled: true,
  })

  useEffect(() => {
    if (!db) return
    getDoc(doc(db, 'settings', 'donation'))
      .then(snap => { if (snap.exists()) setConfig(c => ({ ...c, ...snap.data() })) })
      .catch(() => {})
  }, [])

  if (!config.enabled) return null

  return (
    <div style={{
      border: '2px solid var(--accent-color)',
      borderRadius: 10,
      padding: '20px 18px',
      backgroundColor: 'var(--bg-secondary)',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>❤️</div>
      <h4 style={{ margin: '0 0 10px', color: 'var(--text-primary)' }}>Support Our Paper</h4>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {config.message}
      </p>
      {config.link ? (
        <a
          href={config.link}
          target="_blank"
          rel="noopener noreferrer"
          className="primary"
          style={{ display: 'inline-block', textDecoration: 'none', fontSize: 13, padding: '9px 18px' }}
        >
          {config.buttonText}
        </a>
      ) : (
        <div style={{
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 6,
          padding: '10px 12px',
          fontSize: 13,
          color: 'var(--text-secondary)',
        }}>
          Contact us at <strong>theheadlight@ibw.pps.net</strong>
        </div>
      )}
    </div>
  )
}

export default DonationBox
