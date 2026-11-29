import { useState } from 'react'
import { profile } from '../data'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  // No backend needed: this opens the visitor's email app with the message filled in.
  const submit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${form.name || 'your portfolio'}`)
    const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" className="section veil veil--deep">
      <div className="wrap contact">
        <div>
          <h2 className="section-title">Let&apos;s build something</h2>
          <a className="contact-mail" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <p className="section-lead">Based in {profile.location}. I reply within a couple of days.</p>
          <ul className="socials">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form className="form" onSubmit={submit}>
          <label>
            Your name
            <input required value={form.name} onChange={set('name')} autoComplete="name" />
          </label>
          <label>
            Your email
            <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </label>
          <label>
            Message
            <textarea required rows="5" value={form.message} onChange={set('message')} />
          </label>
          <button className="btn" type="submit">
            Send message
          </button>
          <p className="form-note">This opens your email app with the message filled in.</p>
        </form>
      </div>

      <footer className="footer">
        <span>
          &copy; {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with React, Three.js and Claude.</span>
      </footer>
    </section>
  )
}
