const nodemailer = require("nodemailer");

// Sends the signup OTP email via SMTP (nodemailer).
//
// Real email delivery needs SMTP credentials in backend/.env:
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
// (e.g. Gmail: host smtp.gmail.com, port 587, user = your Gmail address,
//  pass = a Gmail "App Password" — not your normal account password.)
//
// If SMTP is not configured and NODE_ENV is not "production", the OTP is
// printed to the server console instead, so local development still works
// end to end. In production without SMTP this throws, so a misconfigured
// deploy fails loudly instead of silently swallowing OTPs.
function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

async function sendOtpEmail(email, otp) {
  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM in backend/.env to send OTP emails."
      );
    }
    console.log(
      `[DEV OTP] Signup verification code for ${email}: ${otp} (valid 10 minutes). ` +
        "Configure SMTP_* in backend/.env for real email delivery."
    );
    return { delivered: false, devConsole: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Your Mini Social verification code",
    text:
      `Welcome to Mini Social!\n\n` +
      `Your verification code is: ${otp}\n\n` +
      `It is valid for 10 minutes. If you did not sign up, you can ignore this email.`,
    html:
      `<p>Welcome to <strong>Mini Social</strong>!</p>` +
      `<p>Your verification code is:</p>` +
      `<p style="font-size:28px;letter-spacing:6px;font-weight:bold">${otp}</p>` +
      `<p>It is valid for 10 minutes. If you did not sign up, you can ignore this email.</p>`,
  });

  return { delivered: true, devConsole: false };
}

module.exports = { sendOtpEmail, smtpConfigured };
