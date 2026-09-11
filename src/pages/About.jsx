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
          <h2>Contact Your Editors</h2>

          {/* Leadership */}
          <div style={{ marginBottom: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent-color)' }}>Leadership</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Lauren - Editor-in-Chief</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:ldevlin4804@student.pps.net" className="secondary">ldevlin4804@student.pps.net</a></div>
                  <div>📞 (971) 293-7390</div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Eloise - Managing Editor</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:eblaine9994@student.pps.net" className="secondary">eblaine9994@student.pps.net</a></div>
                  <div>📞 (503) 278-2237</div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Malia M. - Publishing Editor</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:mmalempati0016@student.pps.net" className="secondary">mmalempati0016@student.pps.net</a></div>
                  <div>📞 (503) 616-8097</div>
                </div>
              </div>
            </div>
          </div>

          {/* Section Editors */}
          <div style={{ marginBottom: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent-color)' }}>Section Editors</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Maggie</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:mpearson3573@student.pps.net" className="secondary">mpearson3573@student.pps.net</a></div>
                  <div>📞 (503) 887-3634</div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Malija S.</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:mstone1989@student.pps.net" className="secondary">mstone1989@student.pps.net</a></div>
                  <div>📞 (503) 957-5459</div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Naima</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:njaitla8485@student.pps.net" className="secondary">njaitla8485@student.pps.net</a></div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Neea</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:nmende3005@student.pps.net" className="secondary">nmende3005@student.pps.net</a></div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Shara</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:scoltoff0813@student.pps.net" className="secondary">scoltoff0813@student.pps.net</a></div>
                  <div>📞 (503) 801-0600</div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Tobias</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:tginsberg5881@student.pps.net" className="secondary">tginsberg5881@student.pps.net</a></div>
                  <div>📞 (971) 389-9087</div>
                </div>
              </div>
            </div>
          </div>

          {/* Copy Editors */}
          <div style={{ marginBottom: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent-color)' }}>Copy Editors</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Jonas</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:jolson7724@student.pps.net" className="secondary">jolson7724@student.pps.net</a></div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Josephine</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:jvaron0301@student.pps.net" className="secondary">jvaron0301@student.pps.net</a></div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Vince</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:vpascual1013@student.pps.net" className="secondary">vpascual1013@student.pps.net</a></div>
                </div>
              </div>
            </div>
          </div>

          {/* Marketing & Promotion */}
          <div style={{ marginBottom: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent-color)' }}>Marketing & Social Media</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Shayla - Marketing Officer</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:sreuther3302@student.pps.net" className="secondary">sreuther3302@student.pps.net</a></div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Taylor - Marketing Officer</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:thoward3569@student.pps.net" className="secondary">thoward3569@student.pps.net</a></div>
                </div>
              </div>
            </div>
          </div>

          {/* Multimedia & Design */}
          <div style={{ marginBottom: 32 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent-color)' }}>Multimedia & Design</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>JJ - Multimedia Editor</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:preynolds1856@student.pps.net" className="secondary">preynolds1856@student.pps.net</a></div>
                </div>
              </div>

              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Ava - Head of Design</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:athompson9908@student.pps.net" className="secondary">athompson9908@student.pps.net</a></div>
                </div>
              </div>
            </div>
          </div>

          {/* Outreach */}
          <div>
            <h3 style={{ marginBottom: 16, color: 'var(--accent-color)' }}>Outreach</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 20, backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Witnee - Liaison</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  <div>📧 <a href="mailto:wfagan5911@student.pps.net" className="secondary">wfagan5911@student.pps.net</a></div>
                </div>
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


