function DonationBox({
  title = 'Support The Headlight',
  description = 'Help us keep student journalism thriving. Your donation makes a difference.',
  buttonText = 'Donate',
  href = 'https://example.com/donate',
  tiers = [5, 10, 25, 50],
}) {
  return (
    <aside className="donation-box">
      <h3>{title}</h3>
      <p>{description}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {tiers.map((amt) => (
          <a
            key={amt}
            className="donate-button"
            href={`${href}${href.includes('?') ? '&' : '?'}amount=${amt}`}
            target="_blank"
            rel="noreferrer noopener"
            style={{ background: 'var(--primary-color)' }}
          >
            ${amt}
          </a>
        ))}
      </div>
      <a className="donate-button" href={href} target="_blank" rel="noreferrer noopener">{buttonText}</a>
    </aside>
  )
}

export default DonationBox
