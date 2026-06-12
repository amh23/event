import { MailerSend, EmailParams, Sender, Recipient } from "mailersend";
import dotenv from "dotenv";

dotenv.config();

const apiKey = (process.env.MAILERSENDER || process.env.MAILDERSENDER || "").trim();

if (!apiKey) {
  console.error("CRITICAL: MailerSend API key is missing. Check your .env file for MAILERSENDER.");
} else {
  console.log(`MailerSend initialization: Key found, length: ${apiKey.length}`);
  if (!apiKey.startsWith("mlsn.")) {
    console.warn("WARNING: MailerSend API key usually starts with 'mlsn.'. Your key starts with:", apiKey.substring(0, 5));
  }
}

const mailersend = new MailerSend({
  apiKey: apiKey,
});

const sentFrom = new Sender(process.env.MAILERSENDER_FROM || "no-reply@test-eqvygm0xk5dl0p7w.mlsender.net", "Event-App"); // Usually should be from a verified domain

export const sendConfirmationEmail = async (email: string, token: string) => {
  const url = `${process.env.FRONTEND_URL}/confirm/${token}`;
  
  const recipients = [new Recipient(email, "User")];

  const emailParams = new EmailParams()
    .setFrom(sentFrom)
    .setTo(recipients)
    .setSubject("Confirm your Event-App registration")
    .setHtml(`Please click this link to confirm your registration: <a href="${url}">${url}</a>`)
    .setText(`Please click this link to confirm your registration: ${url}`);

  try {
    const response = await mailersend.email.send(emailParams);
    console.log('Email sent successfully:', response);
  } catch (err) {
    console.error('MailerSend Error:', err);
    throw err;
  }
};

export const sendResetPasswordEmail = async (email: string, token: string) => {
  const url = `${process.env.FRONTEND_URL}/reset-password/${token}`;
  
  const recipients = [new Recipient(email, "User")];

  const emailParams = new EmailParams()
    .setFrom(sentFrom)
    .setTo(recipients)
    .setSubject("Reset your Event-App password")
    .setHtml(`Please click this link to reset your password: <a href="${url}">${url}</a>`)
    .setText(`Please click this link to reset your password: ${url}`);

  await mailersend.email.send(emailParams);
};
