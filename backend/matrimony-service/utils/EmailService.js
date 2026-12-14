const nodemailer = require("nodemailer");
const { isCloudflareWorker } = require("./runtime");

if (!isCloudflareWorker()) {
  try {
    require("dotenv").config();
  } catch {
    // Ignore when .env is absent
  }
}

let cachedTransporter = null;
let cachedAuthKey = null;

const getTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const authKey = `${user || ""}:${pass || ""}`;

  if (!cachedTransporter || cachedAuthKey !== authKey) {
    cachedTransporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
    cachedAuthKey = authKey;
  }

  return cachedTransporter;
};

const sendMail = async (email, subject, htmlContent, projectName = process.env.PROJECT_NAME) => {
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    console.error("Invalid or missing recipient email:", email);
    return;
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_USER.trim() || !process.env.EMAIL_PASS.trim()) {
    console.log(`=== [EMAIL SKIPPED] Email credentials (EMAIL_USER / EMAIL_PASS) are not set in .env file. Could not send "${subject}" to ${email} ===`);
    return;
  }

  try {
    const mailOptions = {
      from: `"${projectName || 'Support'}" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      html: htmlContent,
    };

    const transporter = getTransporter();
    await transporter.sendMail(mailOptions);
    console.log(`=== [EMAIL SENT] Successfully sent "${subject}" to ${email} ===`);
  } catch (error) {
    console.error("=== [EMAIL ERROR] Error sending email:", error.message || error, "===");
  }
};

module.exports = { sendMail };
