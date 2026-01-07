function About() {
  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
      <h1>About The Headlight</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Student-run journalism covering news, sports, and culture at our school.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 32 }}>
        {/* Mission Statement */}
        <section style={{ 
          padding: 32, 
          backgroundColor: 'var(--bg-secondary)', 
          borderRadius: 12,
          border: '1px solid var(--border-color)'
        }}>
          <h2 style={{ margin: 0, marginBottom: 16 }}>Our Mission</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            The Headlight is committed to providing accurate, fair, and comprehensive coverage of school and community events. 
            We strive to inform, engage, and represent the diverse voices within our school community while maintaining the 
            highest standards of journalistic integrity and ethical reporting.
          </p>
        </section>

        {/* Editorial Policy */}
        <section>
          <h2>Editorial Policy</h2>
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={{ 
              padding: 20, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 12 }}>Accuracy & Fact-Checking</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                All articles undergo thorough fact-checking and verification. We correct errors promptly and transparently.
              </p>
            </div>
            
            <div style={{ 
              padding: 20, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 12 }}>Independence & Objectivity</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Our editorial decisions are made independently of school administration, student government, and external influences.
              </p>
            </div>
            
            <div style={{ 
              padding: 20, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 12 }}>Diversity & Inclusion</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                We are committed to representing diverse perspectives and ensuring all voices in our community are heard.
              </p>
            </div>
            
            <div style={{ 
              padding: 20, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 12 }}>Ethical Standards</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                We follow professional journalistic ethics, including protecting sources, avoiding conflicts of interest, and maintaining confidentiality when appropriate.
              </p>
            </div>
          </div>
        </section>

        {/* Letter from the Editor */}
        <section style={{ 
          padding: 32, 
          backgroundColor: 'var(--bg-secondary)', 
          borderRadius: 12,
          border: '2px solid var(--accent-color)'
        }}>
          <h2 style={{ margin: 0, marginBottom: 16 }}>Letter from the Editor</h2>
          <div style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 16 }}>
            <p style={{ margin: 0, marginBottom: 16 }}>
              Welcome to The Headlight, your student newspaper and voice of the school community. As Editor-in-Chief, 
              I'm proud to lead a team of dedicated student journalists who are passionate about telling important stories 
              and keeping our community informed.
            </p>
            <p style={{ margin: 0, marginBottom: 16 }}>
              This year, we're focusing on deepening our coverage of student life, amplifying underrepresented voices, 
              and providing in-depth analysis of issues that matter to our school community. We believe that strong 
              journalism strengthens democracy, even at the school level.
            </p>
            <p style={{ margin: 0 }}>
              Thank you for reading, engaging, and being part of our community. Your feedback and story ideas are always welcome.
            </p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14 }}>
            <span style={{ fontWeight: 'bold' }}>Sarah Johnson</span>
            <span style={{ color: 'var(--text-secondary)' }}>Editor-in-Chief, 2024</span>
          </div>
        </section>

        {/* Contact Information */}
        <section>
          <h2>Contact Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            <div style={{ 
              padding: 24, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 16 }}>General Inquiries</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>📧</span>
                  <span>editor@theheadlight.edu</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>📞</span>
                  <span>(555) 123-4567</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>📍</span>
                  <span>Room 205, Journalism Department</span>
                </div>
              </div>
            </div>
            
            <div style={{ 
              padding: 24, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 16 }}>Social Media</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                <a href="https://twitter.com/theheadlight" target="_blank" rel="noopener noreferrer" className="secondary">
                  🐦 @theheadlight
                </a>
                <a href="https://instagram.com/theheadlight" target="_blank" rel="noopener noreferrer" className="secondary">
                  📸 @theheadlight
                </a>
                <a href="https://facebook.com/theheadlight" target="_blank" rel="noopener noreferrer" className="secondary">
                  📘 The Headlight Newspaper
                </a>
                <a href="https://youtube.com/theheadlight" target="_blank" rel="noopener noreferrer" className="secondary">
                  📺 The Headlight GNN
                </a>
              </div>
            </div>
            
            <div style={{ 
              padding: 24, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <h3 style={{ margin: 0, marginBottom: 16 }}>Submit Content</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                <a href="mailto:submissions@theheadlight.edu" className="secondary">
                  📝 Article Submissions
                </a>
                <a href="mailto:photos@theheadlight.edu" className="secondary">
                  📷 Photo Submissions
                </a>
                <a href="mailto:letters@theheadlight.edu" className="secondary">
                  💬 Letters to the Editor
                </a>
                <a href="mailto:news@theheadlight.edu" className="secondary">
                  📰 News Tips
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* History */}
        <section style={{ 
          padding: 32, 
          backgroundColor: 'var(--bg-secondary)', 
          borderRadius: 12,
          border: '1px solid var(--border-color)'
        }}>
          <h2>Our History</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            Founded in 1952, The Headlight has been the voice of student journalism at our school for over 70 years. 
            We've covered major events, celebrated student achievements, and provided a platform for important discussions 
            that shape our school community. Our alumni include award-winning journalists, authors, and media professionals 
            who got their start writing for The Headlight.
          </p>
        </section>
      </div>
    </main>
  )
}

export default About


