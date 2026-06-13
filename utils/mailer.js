const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

/**
 * Sends an email with a PDF file attached.
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} body - Plain text body message
 * @param {string} attachmentPath - Absolute path to the PDF attachment
 * @param {string} attachmentName - Custom name for the attached file (optional)
 * @returns {Promise<object>} - Result of the email dispatch
 */
async function sendEmailWithAttachment(to, subject, body, attachmentPath, attachmentName) {
  const {
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_SECURE,
    EMAIL_USER,
    EMAIL_PASS,
    EMAIL_FROM
  } = process.env;

  // Fallback if credentials are missing
  if (!EMAIL_USER || !EMAIL_PASS) {
    console.warn('⚠️ EMAIL_USER or EMAIL_PASS not set in .env. Skipping actual mail send.');
    return {
      success: true,
      message: 'Simulated email sent successfully (credentials missing in .env).',
      simulated: true
    };
  }

  const transporter = nodemailer.createTransport({
    host: EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(EMAIL_PORT || '587', 10),
    secure: EMAIL_SECURE === 'true',
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS
    }
  });

  const mailOptions = {
    from: EMAIL_FROM || EMAIL_USER,
    to: to,
    subject: subject,
    text: body,
    attachments: [
      {
        filename: attachmentName || path.basename(attachmentPath),
        path: attachmentPath
      }
    ]
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️ Email sent successfully to ${to}: ${info.messageId}`);
    return {
      success: true,
      messageId: info.messageId,
      simulated: false
    };
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error);
    throw error;
  }
}

module.exports = { sendEmailWithAttachment };
