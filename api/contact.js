import nodemailer from 'nodemailer'

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).json({ error: `Method ${req.method} not allowed` })
  }

  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com'
  const smtpPort = Number(process.env.SMTP_PORT) || 465
  const receiver = process.env.CONTACT_RECEIVER || 'abhijithea1@gmail.com'

  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      configured: false,
      error: 'SMTP credentials (SMTP_USER / SMTP_PASS) are not configured on the server.',
    })
  }

  let body = {}
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request body.' })
  }

  const { name = '', email = '', topic = 'Portfolio Inquiry', message = '', _honey = '' } = body

  if (_honey) {
    return res.status(200).json({ success: true })
  }

  const cleanName = String(name).trim()
  const cleanEmail = String(email).trim()
  const cleanTopic = String(topic).trim() || 'Portfolio Inquiry'
  const cleanMessage = String(message).trim()

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return res.status(400).json({ error: 'Name, email, and message are required.' })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' })
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      family: 4, // Prevent IPv6 DNS stalls on Windows/cloud networks
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })

    const safeName = escapeHtml(cleanName)
    const safeEmail = escapeHtml(cleanEmail)
    const safeTopic = escapeHtml(cleanTopic)
    const safeMessage = escapeHtml(cleanMessage).replace(/\n/g, '<br />')

    await transporter.sendMail({
      from: `"Portfolio Dispatch (${cleanName.replace(/["\r\n]/g, '')})" <${smtpUser}>`,
      to: receiver,
      replyTo: cleanEmail,
      subject: `[Portfolio // ${cleanTopic}] New message from ${cleanName}`,
      text: `New Portfolio Message\n\nTopic: ${cleanTopic}\nName: ${cleanName}\nEmail: ${cleanEmail}\n\nMessage:\n${cleanMessage}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #090d16; color: #e2e8f0; border: 1px solid #1e293b; border-radius: 14px; overflow: hidden;">
          <div style="padding: 18px 24px; background: linear-gradient(135deg, #0b1324 0%, #101b33 100%); border-bottom: 1px solid #1e293b;">
            <span style="font-size: 11px; letter-spacing: 0.12em; color: #00e5ff; font-weight: 700; text-transform: uppercase;">Portfolio Direct Mail</span>
            <h2 style="margin: 6px 0 0; font-size: 20px; color: #ffffff;">New Inquiry: ${safeTopic}</h2>
          </div>
          <div style="padding: 22px 24px;">
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px;">
              <tr>
                <td style="padding: 8px 0; color: #94a3b8; width: 90px; font-size: 13px;">Sender</td>
                <td style="padding: 8px 0; color: #f8fafc; font-weight: 600; font-size: 14px;">${safeName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #94a3b8; font-size: 13px;">Email</td>
                <td style="padding: 8px 0; font-size: 14px;"><a href="mailto:${safeEmail}" style="color: #00e5ff; text-decoration: none;">${safeEmail}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #94a3b8; font-size: 13px;">Topic</td>
                <td style="padding: 8px 0; color: #f8fafc; font-size: 14px;">${safeTopic}</td>
              </tr>
            </table>
            <div style="padding: 16px; background: #060911; border: 1px solid #1e293b; border-radius: 10px;">
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 8px;">Message</div>
              <div style="font-size: 14px; line-height: 1.65; color: #e2e8f0;">${safeMessage}</div>
            </div>
          </div>
          <div style="padding: 12px 24px; background: #060911; border-top: 1px solid #1e293b; font-size: 12px; color: #64748b;">
            Hit Reply in your inbox to respond directly to ${safeEmail}.
          </div>
        </div>
      `,
    })

    return res.status(200).json({ success: true, via: 'smtp' })
  } catch (error) {
    console.error('SMTP send failed:', error)
    return res.status(500).json({ error: 'Mail server failed to send message.' })
  }
}
