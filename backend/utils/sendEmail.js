const nodemailer = require('nodemailer');

function buildTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE !== 'false', // true for 465, false for 587
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Sends an admin notification + a confirmation email to the sender.
 * Failures are caught by the caller — email issues should never
 * block the message from being stored in MongoDB.
 */
async function sendContactEmails({ name, email, subject, message }) {
  const transporter = buildTransporter();
  const fromAddress = process.env.SMTP_USER;
  const adminAddress = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  const adminMail = {
    from: `"Portfolio Contact Form" <${fromAddress}>`,
    to: adminAddress,
    replyTo: email,
    subject: `New portfolio message: ${subject}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width:560px; margin:auto;">
        <h2 style="color:#10131c;">New message from your portfolio</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space:pre-wrap; background:#f6f7fb; padding:14px; border-radius:8px;">${escapeHtml(message)}</p>
      </div>
    `,
  };

  const confirmationMail = {
    from: `"Anshika Agarwal" <${fromAddress}>`,
    to: email,
    subject: `Thanks for reaching out, ${name.split(' ')[0]}!`,
    text: `Hi ${name},\n\nThanks for your message — I've received it and will get back to you within 24-48 hours.\n\nYour message:\n"${message}"\n\nBest,\nAnshika Agarwal`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width:560px; margin:auto;">
        <h2 style="color:#10131c;">Thanks for reaching out, ${escapeHtml(name.split(' ')[0])}!</h2>
        <p>I've received your message and will get back to you within <strong>24–48 hours</strong>.</p>
        <p style="white-space:pre-wrap; background:#f6f7fb; padding:14px; border-radius:8px;">${escapeHtml(message)}</p>
        <p>— Anshika Agarwal</p>
      </div>
    `,
  };

  await Promise.all([transporter.sendMail(adminMail), transporter.sendMail(confirmationMail)]);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = { sendContactEmails };
