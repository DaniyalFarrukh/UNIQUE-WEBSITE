import nodemailer from "nodemailer";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  reason?: string;
}

export interface EmailProvider {
  sendMail(message: EmailMessage): Promise<EmailSendResult>;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

export class NodemailerEmailProvider implements EmailProvider {
  async sendMail(message: EmailMessage): Promise<EmailSendResult> {
    if (!isSmtpConfigured()) {
      return {
        sent: false,
        skipped: true,
        reason: "SMTP credentials not configured in environment",
      };
    }

    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === "true" || port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const from = process.env.EMAIL_FROM || process.env.SMTP_USER!;
    const info = await transporter.sendMail({
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });

    return {
      sent: true,
      messageId: info.messageId,
    };
  }
}

export function getEmailProvider(): EmailProvider {
  return new NodemailerEmailProvider();
}
