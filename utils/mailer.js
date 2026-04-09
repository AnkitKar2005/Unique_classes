const nodemailer = require('nodemailer');

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

// Notify admin when a new demo registration comes in
const sendDemoRegistrationEmail = async ({ name, studentName, cls, board, phone, mode }) => {
  if (!process.env.EMAIL_USER) return; // skip if email not configured

  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL,
    subject: `📋 New Demo Registration – Class ${cls} | ${name}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e8821a;border-radius:10px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#e8821a,#c9922a);padding:20px 24px">
          <h2 style="color:#fff;margin:0">🪷 Unique Sanskrit Classes</h2>
          <p style="color:#fff;opacity:.85;margin:4px 0 0">New Demo Registration</p>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#7a6b52;width:140px">Parent Name</td><td style="padding:8px 0;font-weight:600">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#7a6b52">Student Name</td><td style="padding:8px 0;font-weight:600">${studentName || '—'}</td></tr>
            <tr><td style="padding:8px 0;color:#7a6b52">Class</td><td style="padding:8px 0;font-weight:600">Class ${cls}</td></tr>
            <tr><td style="padding:8px 0;color:#7a6b52">Board</td><td style="padding:8px 0;font-weight:600">${board || '—'}</td></tr>
            <tr><td style="padding:8px 0;color:#7a6b52">Phone</td><td style="padding:8px 0;font-weight:600">${phone}</td></tr>
            <tr><td style="padding:8px 0;color:#7a6b52">Mode</td><td style="padding:8px 0;font-weight:600">${mode || 'Offline'}</td></tr>
          </table>
          <a href="https://wa.me/91${phone}" style="display:inline-block;margin-top:16px;background:#25D366;color:#fff;padding:10px 22px;border-radius:50px;text-decoration:none;font-weight:600">
            📲 WhatsApp ${name}
          </a>
        </div>
        <div style="background:#faf7f0;padding:12px 24px;font-size:12px;color:#7a6b52">
          This is an automated notification from your Unique Sanskrit Classes backend.
        </div>
      </div>
    `,
  });
};

// Welcome email for new student registration
const sendWelcomeEmail = async ({ name, email }) => {
  if (!process.env.EMAIL_USER) return;

  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `🪷 Welcome to Unique Sanskrit Classes, ${name}!`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">
        <div style="background:linear-gradient(135deg,#e8821a,#c9922a);padding:24px;border-radius:10px 10px 0 0">
          <h2 style="color:#fff;margin:0">नमस्ते ${name}! 🙏</h2>
        </div>
        <div style="padding:24px;border:1px solid #e8c77d;border-top:none;border-radius:0 0 10px 10px">
          <p>Welcome to <strong>Unique Sanskrit Classes</strong> by Sukanti Kar.</p>
          <p>Your account has been created successfully. You can now log in to access your dashboard, study materials, and upcoming tests.</p>
          <p style="color:#7a6b52;font-size:13px">If you have any questions, feel free to WhatsApp us directly.</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendDemoRegistrationEmail, sendWelcomeEmail };
