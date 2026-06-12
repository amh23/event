import { MailerSend, EmailParams, Sender, Recipient } from "mailersend";
import dotenv from "dotenv";

dotenv.config();

const apiKey = (process.env.MAILERSENDER || "").trim();

const testEmail = async () => {
  if (!apiKey || !apiKey.startsWith('mlsn.')) {
    console.error("❌ Invalid API Key format. Key must start with 'mlsn.'");
    console.log("Current Key starts with:", apiKey.substring(0, 5));
    process.exit(1);
  }

  const mailersend = new MailerSend({ apiKey });
  const sentFrom = new Sender(process.env.MAILERSENDER_FROM || "MS_0Nl38V@trial-z3m5jlrvkpq4pyo5.mlsender.net", "Test App");
  
  // Replace this with YOUR MailerSend account email
  const recipientEmail = "sontsont@gmail.com"; 

  const recipients = [new Recipient(recipientEmail, "Test User")];

  const emailParams = new EmailParams()
    .setFrom(sentFrom)
    .setTo(recipients)
    .setSubject("MailerSend Verification Test")
    .setHtml("<strong>If you see this, your MailerSend configuration is correct!</strong>")
    .setText("If you see this, your MailerSend configuration is correct!");

  console.log(`Attempting to send test email to ${recipientEmail}...`);

  try {
    const response = await mailersend.email.send(emailParams);
    console.log("✅ SUCCESS! Email sent. Response:", response);
  } catch (err: any) {
    console.error("❌ FAILED!");
    if (err.body) {
      console.error("Error Message:", err.body.message);
      if (err.body.errors) console.error("Validation Errors:", JSON.stringify(err.body.errors, null, 2));
    } else {
      console.error(err);
    }
  }
};

testEmail();
