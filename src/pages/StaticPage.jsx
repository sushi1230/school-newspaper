import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const PAGES = {
  '/privacy': {
    title: 'Privacy Policy',
    body: [
      'The Headlight is committed to protecting the privacy of our readers, contributors, and staff. This privacy policy outlines how we collect, use, and protect personal information.',
      'We may collect your name and email address if you sign up for our newsletter or submit a tip through our anonymous tip line. We do not sell or share personal information with third parties.',
      'Our website may use cookies to improve your browsing experience. These cookies do not contain personal information and are used solely to track site analytics.',
      'If you have questions about our privacy practices, please contact our staff through the About page.',
      'This policy was last updated in September 2026.'
    ]
  },
  '/terms': {
    title: 'Terms of Service',
    body: [
      'By using The Headlight website, you agree to the following terms of service. Please read them carefully before continuing.',
      'All content published on The Headlight is the intellectual property of the student writers, editors, and artists who created it. You may not reproduce or distribute this content without permission.',
      'Comments and submissions must follow school conduct policies. We reserve the right to remove any content that is inappropriate or violates these terms.',
      'The Headlight is a student-run publication and does not represent the views of the school administration.',
      'We are not responsible for the accuracy of third-party links or content referenced on our site.',
      'These terms were last updated in September 2026.'
    ]
  },
  '/accessibility': {
    title: 'Accessibility',
    body: [
      'The Headlight is committed to making our website accessible to everyone. We strive to meet WCAG 2.1 AA standards and continuously work to improve the accessibility of our content.',
      'Our website supports keyboard navigation, screen readers, and high-contrast themes. You can switch between light and dark modes using the toggle in the header.',
      'All images include descriptive alt text. Videos include captions where available.',
      'If you encounter any accessibility barriers while using our site, please let us know by contacting our staff through the About page. We will work to resolve the issue as quickly as possible.',
      'We are dedicated to ensuring that our journalism is available and readable by all members of our community.'
    ]
  }
}

function StaticPage() {
  const location = useLocation()
  const page = PAGES[location.pathname]

  useEffect(() => {
    document.title = page ? `${page.title} — The Headlight` : 'The Headlight'
  }, [page])

  if (!page) {
    return (
      <main className="main-content" style={{ padding: 'var(--space-xl) var(--container-padding)', maxWidth: 780, margin: '0 auto' }}>
        <h1>Page Not Found</h1>
        <p>This page does not exist.</p>
      </main>
    )
  }

  return (
    <main className="main-content" style={{ padding: 'var(--space-xl) var(--container-padding)', maxWidth: 780, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 'var(--space-lg)' }}>{page.title}</h1>
      {page.body.map((para, i) => <p key={i}>{para}</p>)}
    </main>
  )
}

export default StaticPage
