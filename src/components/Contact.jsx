import { useState } from 'react'
import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { submitContactForm } from '../lib/api'
import { isValidEmail, sanitizeUrl } from '../lib/validation'
import { isSupabaseConfigured } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function Contact({ profile, sectionMeta, isAlt = true }) {
  const title = sectionMeta?.title || 'Contact'
  const subtitle = sectionMeta?.description || "Let's connect"

  const email = (profile?.email || '').replace(/\s+/g, '')
  const phone = profile?.phone || ''
  const linkedin = sanitizeUrl(profile?.linkedin_url)
  const github = sanitizeUrl(profile?.github_url)
  const twitter = sanitizeUrl(profile?.twitter_url)
  const website = sanitizeUrl(profile?.website_url)
  const location = profile?.location || ''
  const otherSocials = Array.isArray(profile?.other_socials) ? profile.other_socials : []

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', companyTrap: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [lastSubmittedAt, setLastSubmittedAt] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Honeypot anti-spam trap (bots fill hidden fields)
    if (form.companyTrap) {
      setSubmitted(true)
      return
    }

    // Client-side rate-limit cooldown (20s)
    if (Date.now() - lastSubmittedAt < 20000) {
      toast.error('Please wait a few seconds before sending another message.')
      return
    }

    if (!form.name.trim()) {
      toast.error('Please enter your name.')
      return
    }
    if (!isValidEmail(form.email)) {
      toast.error('Please enter a valid email address.')
      return
    }
    if (form.message.trim().length < 5) {
      toast.error('Please enter a message (at least 5 characters).')
      return
    }

    if (!isSupabaseConfigured()) {
      // Fallback to mailto draft if Supabase isn't configured yet
      const subject = encodeURIComponent(form.subject || `Portfolio Inquiry from ${form.name}`)
      const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`)
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
      return
    }

    setSubmitting(true)
    try {
      await submitContactForm({
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
      })
      setSubmitted(true)
      setLastSubmittedAt(Date.now())
      setForm({ name: '', email: '', subject: '', message: '', companyTrap: '' })
      toast.success('Message sent! Thank you for reaching out.')
    } catch (err) {
      toast.error(err.message || 'Could not send message. Please try email directly.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="GET IN TOUCH" title={title} subtitle={subtitle} />
        </Reveal>

        <div className="contact-layout">
          <div className="contact-grid">
            {email && (
              <Reveal as="a" href={`mailto:${email}`} className="contact-card card" effect="fade-up">
                <span className="contact-icon" aria-hidden="true">✉</span>
                <strong>Email</strong>
                <p className="contact-value">{email}</p>
              </Reveal>
            )}
            {phone && (
              <Reveal as="a" href={`tel:${phone.replace(/\s/g, '')}`} className="contact-card card" effect="fade-up" delay={60}>
                <span className="contact-icon" aria-hidden="true">📞</span>
                <strong>Phone</strong>
                <p className="contact-value">{phone}</p>
              </Reveal>
            )}
            {linkedin && (
              <Reveal as="a" href={linkedin} target="_blank" rel="noreferrer" className="contact-card card" effect="fade-up" delay={120}>
                <span className="contact-icon" aria-hidden="true">in</span>
                <strong>LinkedIn</strong>
                <p className="contact-value">@{profile?.linkedin_username || 'LinkedIn'}</p>
              </Reveal>
            )}
            {github && (
              <Reveal as="a" href={github} target="_blank" rel="noreferrer" className="contact-card card" effect="fade-up" delay={180}>
                <span className="contact-icon" aria-hidden="true">⌘</span>
                <strong>GitHub</strong>
                <p className="contact-value">@{profile?.github_username || 'GitHub'}</p>
              </Reveal>
            )}
            {twitter && (
              <Reveal as="a" href={twitter} target="_blank" rel="noreferrer" className="contact-card card" effect="fade-up" delay={210}>
                <span className="contact-icon" aria-hidden="true">𝕏</span>
                <strong>Twitter / X</strong>
                <p className="contact-value">Profile ↗</p>
              </Reveal>
            )}
            {website && (
              <Reveal as="a" href={website} target="_blank" rel="noreferrer" className="contact-card card" effect="fade-up" delay={230}>
                <span className="contact-icon" aria-hidden="true">🌐</span>
                <strong>Website</strong>
                <p className="contact-value">Visit ↗</p>
              </Reveal>
            )}
            {otherSocials.map((s, idx) => {
              const href = sanitizeUrl(s.url)
              return href ? (
                <Reveal key={`${s.label}-${idx}`} as="a" href={href} target="_blank" rel="noreferrer" className="contact-card card" effect="fade-up">
                  <span className="contact-icon" aria-hidden="true">↗</span>
                  <strong>{s.label}</strong>
                  <p className="contact-value">Open profile</p>
                </Reveal>
              ) : null
            })}
            {location && (
              <Reveal as="div" className="contact-card card contact-card--location" effect="fade-up" delay={240}>
                <span className="contact-icon" aria-hidden="true">📍</span>
                <strong>Location</strong>
                <p className="contact-value">{location}</p>
              </Reveal>
            )}
          </div>

          <Reveal as="form" className="contact-form card" effect="fade-up" onSubmit={handleSubmit} noValidate>
            <h3>Send a Direct Message</h3>
            <p className="muted" style={{ marginTop: 0 }}>
              Have an opportunity, project idea, or question? Send a message directly.
            </p>

            {/* Hidden honeypot field for spam filtering */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.companyTrap}
              onChange={(e) => setForm({ ...form, companyTrap: e.target.value })}
              style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
            />

            <div className="contact-form-row">
              <div className="form-group">
                <label htmlFor="contact-name">Your Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="contact-email">Your Email *</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="jane@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                placeholder="Role inquiry, collaboration, feedback..."
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Message *</label>
              <textarea
                id="contact-message"
                rows={4}
                placeholder="Write your message here..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>

            {submitted && (
              <p className="contact-success-note">
                Thank you! Your message has been received.
              </p>
            )}

            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
