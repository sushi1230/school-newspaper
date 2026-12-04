import './About.css'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'

function About() {
  useEffect(() => {
    document.title = 'About — The Headlight'
  }, [])

  return (
    <main className="main-content about-page">

      {/* Masthead hero */}
      <div className="about-hero">
        <div className="about-hero-inner">
          <p className="about-hero-label">Est. Ida B. Wells High School · Portland, Oregon</p>
          <h1 className="about-hero-title">About The Headlight</h1>
          <p className="about-hero-sub">
            Student-run journalism covering news, culture, and community at IBW since day one.
          </p>
        </div>
      </div>

      <div className="about-body">

        {/* Mission + History two-column */}
        <div className="about-two-col">
          <section className="about-card about-card--accent">
            <h2>Our Mission</h2>
            <p>
              The Headlight is committed to providing accurate, fair, and comprehensive coverage of
              school and community events. We strive to inform, engage, and represent the diverse
              voices within our school community while maintaining the highest standards of
              journalistic integrity and ethical reporting.
            </p>
          </section>

          <section className="about-card">
            <h2>Our History</h2>
            <p>
              The Headlight is the student newspaper of Ida B. Wells High School in Portland, Oregon.
              We cover campus news, student life, arts, sports, and the issues that matter most to our
              community. Our team of student journalists is committed to honest, independent reporting
              that gives every voice at IBW a place to be heard.
            </p>
          </section>
        </div>

        {/* Letter from the editor */}
        <section className="about-letter">
          <div className="about-letter-rule" />
          <div className="about-letter-body">
            <span className="about-letter-eyebrow">Letter from the Editor</span>
            <blockquote>
              <p>
                Welcome to The Headlight, your student newspaper and voice of the school community.
                As Editor-in-Chief, I'm proud to lead a team of dedicated student journalists who are
                passionate about telling important stories and keeping our community informed.
              </p>
              <p>
                This year, we're focusing on deepening our coverage of student life, amplifying
                underrepresented voices, and providing in-depth analysis of issues that matter to our
                school community. We believe that strong journalism strengthens democracy, even at the
                school level.
              </p>
              <p>
                Thank you for reading, engaging, and being part of our community. Your feedback and
                story ideas are always welcome.
              </p>
            </blockquote>
            <footer>
              <strong>Lauren Devlin</strong>
              <span>Editor-in-Chief, 2026–27</span>
            </footer>
          </div>
          <div className="about-letter-rule" />
        </section>

        {/* Editorial policy */}
        <section className="about-policy">
          <h2 className="about-section-title">Editorial Policy</h2>
          <div className="about-policy-grid">
            {[
              {
                title: 'Accuracy & Fact-Checking',
                body: 'All articles undergo thorough fact-checking and verification. We correct errors promptly and transparently.',
              },
              {
                title: 'Independence & Objectivity',
                body: 'Our editorial decisions are made independently of school administration, student government, and external influences.',
              },
              {
                title: 'Diversity & Inclusion',
                body: 'We are committed to representing diverse perspectives and ensuring all voices in our community are heard.',
              },
              {
                title: 'Ethical Standards',
                body: 'We follow professional journalistic ethics, including protecting sources, avoiding conflicts of interest, and maintaining confidentiality when appropriate.',
              },
            ].map(({ title, body }) => (
              <div className="about-policy-item" key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="about-contact">
          <h2 className="about-section-title">Contact Your Editors</h2>

          {[
            {
              label: 'Leadership',
              people: [
                { name: 'Lauren Devlin', role: 'Editor-in-Chief', email: 'ldevlin4804@student.pps.net' },
                { name: 'Eloise Blaine', role: 'Managing Editor', email: 'eblaine9994@student.pps.net' },
                { name: 'Malia Malempati', role: 'Publishing Editor', email: 'mmalempati0016@student.pps.net' },
              ],
            },
            {
              label: 'Section Editors',
              people: [
                { name: 'Maggie Pearson', role: 'Section Editor', email: 'mpearson3573@student.pps.net' },
                { name: 'Malija Stone', role: 'Section Editor', email: 'mstone1989@student.pps.net' },
                { name: 'Naima Jaitla', role: 'Section Editor', email: 'njaitla8485@student.pps.net' },
                { name: 'Neea Mende', role: 'Section Editor', email: 'nmende3005@student.pps.net' },
                { name: 'Shara Coltoff', role: 'Section Editor', email: 'scoltoff0813@student.pps.net' },
                { name: 'Tobias Ginsberg', role: 'Section Editor', email: 'tginsberg5881@student.pps.net' },
              ],
            },
            {
              label: 'Copy Editors',
              people: [
                { name: 'Jonas Olson', role: 'Copy Editor', email: 'jolson7724@student.pps.net' },
                { name: 'Josephine Varon', role: 'Copy Editor', email: 'jvaron0301@student.pps.net' },
                { name: 'Vince Pascual', role: 'Copy Editor', email: 'vpascual1013@student.pps.net' },
              ],
            },
            {
              label: 'Multimedia & Design',
              people: [
                { name: 'JJ Reynolds', role: 'Multimedia Editor', email: 'preynolds1856@student.pps.net' },
                { name: 'Ava Thompson', role: 'Head of Design', email: 'athompson9908@student.pps.net' },
              ],
            },
            {
              label: 'Marketing & Outreach',
              people: [
                { name: 'Shayla Reuther', role: 'Marketing Officer', email: 'sreuther3302@student.pps.net' },
                { name: 'Taylor Howard', role: 'Marketing Officer', email: 'thoward3569@student.pps.net' },
                { name: 'Witnee Fagan', role: 'Liaison', email: 'wfagan5911@student.pps.net' },
              ],
            },
          ].map(({ label, people }) => (
            <div className="about-contact-group" key={label}>
              <h3 className="about-contact-label">{label}</h3>
              <div className="about-contact-grid">
                {people.map(({ name, role, email }) => (
                  <a key={email} href={`mailto:${email}`} className="about-contact-card">
                    <div className="about-contact-name">{name}</div>
                    <div className="about-contact-role">{role}</div>
                    <div className="about-contact-email">{email}</div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Join us CTA */}
        <section className="about-join">
          <h2>Want to Join The Headlight?</h2>
          <p>
            We welcome writers, photographers, designers, and podcasters. If you go to IBW and have a
            story to tell, reach out to any of our editors above or submit a tip.
          </p>
          <div className="about-join-buttons">
            <Link to="/tips" className="primary">Submit a Story Idea</Link>
            <Link to="/staff" className="secondary">Meet the Staff</Link>
          </div>
        </section>

      </div>
    </main>
  )
}

export default About
