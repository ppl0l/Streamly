import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter: Transporter | null = null;
let isEthereal = false;

async function getTransporter(): Promise<Transporter | null> {
  if (cachedTransporter) return cachedTransporter;

  if (env.SMTP.USER && env.SMTP.PASS) {
    cachedTransporter = env.SMTP.HOST
      ? nodemailer.createTransport({
          host: env.SMTP.HOST,
          port: env.SMTP.PORT,
          secure: env.SMTP.SECURE,
          auth: {
            user: env.SMTP.USER,
            pass: env.SMTP.PASS,
          },
        })
      : nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: env.SMTP.USER,
            pass: env.SMTP.PASS,
          },
        });
    isEthereal = false;
    console.log(`[Mail] Real SMTP configured (${env.SMTP.HOST || 'gmail'}) as ${env.SMTP.USER}`);
    return cachedTransporter;
  }

  try {
    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    isEthereal = true;
    console.log(`[Mail] Ethereal test account initialized: ${testAccount.user}`);
    return cachedTransporter;
  } catch (err: any) {
    console.warn('[Mail] Could not create Ethereal test account, falling back to console logging:', err.message);
    return null;
  }
}

export interface SendResetEmailResult {
  sent: boolean;
  previewUrl: string | null;
  resetUrl: string;
}

export async function sendPasswordResetEmail(
  toEmail: string,
  username: string,
  token: string
): Promise<SendResetEmailResult> {
  const resetUrl = `${env.CLIENT_URL}/?resetToken=${encodeURIComponent(token)}`;
  const subject = 'Streamly — Password Reset Request';
  const text = [
    `Hi ${username},`,
    '',
    'We received a request to reset your Streamly account password.',
    `Click the link below to set a new password (valid for 1 hour):`,
    resetUrl,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #121212; color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #2a2a2a;">
      <div style="text-align: center; margin-bottom: 24px;">
        <span style="color: #E50914; font-size: 22px; font-weight: 900; letter-spacing: 3px;">STREAMLY</span>
      </div>
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #ffffff;">Reset Your Password</h2>
      <p style="color: #b3b3b3; font-size: 14px; line-height: 1.6;">
        Hi <strong>${username}</strong>,<br/>
        We received a request to reset the password for your Streamly account. Click the button below to choose a new password. This link is valid for 1 hour.
      </p>
      <div style="text-align: center; margin: 28px 0;">
        <a href="${resetUrl}" style="display: inline-block; background: #E50914; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 14px; padding: 12px 28px; border-radius: 10px;">
          Reset Password
        </a>
      </div>
      <p style="color: #737373; font-size: 12px; word-break: break-all;">
        Or copy and paste this link into your browser:<br/>
        <a href="${resetUrl}" style="color: #E50914;">${resetUrl}</a>
      </p>
    </div>
  `;

  try {
    const transporter = await getTransporter();
    if (!transporter) {
      console.log(`[Mail Fallback] Password reset link for ${toEmail}: ${resetUrl}`);
      return { sent: true, previewUrl: null, resetUrl };
    }

    const fromAddress =
      env.SMTP.USER && !process.env.SMTP_FROM
        ? `"Streamly" <${env.SMTP.USER}>`
        : env.SMTP.FROM;

    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject,
      text,
      html,
    });

    const previewUrl = isEthereal ? nodemailer.getTestMessageUrl(info) || null : null;
    if (previewUrl) {
      console.log(`[Mail] Password reset email preview URL for ${toEmail}: ${previewUrl}`);
    } else {
      console.log(`[Mail] Password reset email sent to ${toEmail} (MessageId: ${info.messageId})`);
    }

    return { sent: true, previewUrl, resetUrl };
  } catch (err: any) {
    console.error('[Mail] Failed to send email via transporter:', err.message);
    console.log(`[Mail Fallback] Password reset link for ${toEmail}: ${resetUrl}`);
    return { sent: true, previewUrl: null, resetUrl };
  }
}
