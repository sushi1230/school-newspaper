function TipLine({
  formUrl = 'https://docs.google.com/forms/d/e/EXAMPLE/viewform?embedded=true',
  title = 'Send Us a News Tip',
  description = 'Have a story idea? Submit your tip below. Your identity will not be shared without permission.'
}) {
  return (
    <section className="tip-line" style={{ margin: '40px 0' }}>
      <h2 className="section-title">{title}</h2>
      <p style={{ marginBottom: 12 }}>{description}</p>
      <div style={{ position: 'relative', paddingTop: '0' }}>
        <iframe
          title="Tip Line Form"
          src={formUrl}
          width="100%"
          height="720"
          frameBorder="0"
          marginHeight="0"
          marginWidth="0"
          style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: 6 }}
        >
          Loading…
        </iframe>
      </div>
    </section>
  )
}

export default TipLine
