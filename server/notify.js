/**
 * Optional email alert for new applications, sent through Resend (https://resend.com).
 * Set RESEND_API_KEY and NOTIFY_EMAIL to enable. NOTIFY_FROM defaults to Resend's test sender.
 * Failures are logged and never block the candidate's submission.
 */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export async function notifyNewApplication(app, adminUrl) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  const rows = [
    ['Reference', app.id],
    ['Name', app.fullName],
    ['Programme', app.program === 'Internship' ? `Internship (${app.internshipDuration})` : 'Job'],
    ['Department', app.department],
    ['Mobile', app.mobile],
    ['Email', app.email],
    ['Location', `${app.city}, ${app.state}`],
    ['Preferred slot', `${app.preferredDate} · ${app.preferredTime}`],
  ];
  const html = `<h2 style="font-family:sans-serif">New application — Pay&amp;Serve</h2>
    <table style="font-family:sans-serif;font-size:14px">${rows.map(([k, v]) => `<tr><td style="color:#5e7eb5;padding:4px 16px 4px 0">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</table>
    ${adminUrl ? `<p style="font-family:sans-serif"><a href="${esc(adminUrl)}">Open Recruitment Admin</a></p>` : ''}`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || 'Pay&Serve Careers <onboarding@resend.dev>',
        to: to.split(',').map((s) => s.trim()).filter(Boolean),
        subject: `New ${app.program === 'Internship' ? 'internship' : 'job'} application: ${app.fullName} — ${app.department}`,
        html,
      }),
    });
    if (!res.ok) console.error('Email notification failed:', res.status, await res.text());
  } catch (err) {
    console.error('Email notification error:', err.message);
  }
}
