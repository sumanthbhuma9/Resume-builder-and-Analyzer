import nodemailer from 'nodemailer';

// Create reusable transporter using SMTP credentials from .env
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000, // 10 seconds
    socketTimeout: 15000, // 15 seconds
});

/**
 * Send password reset 6-digit verification code email
 */
export const sendResetEmail = async (toEmail, otpCode) => {
    const mailOptions = {
        from: `"Resume Builder" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject: 'Password Reset Verification Code - Resume Builder',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff; text-center;">
                <h2 style="color: #16a34a; margin-bottom: 8px;">Password Reset Code</h2>
                <p style="color: #374151; font-size: 14px;">Use the following 6-digit code to reset your password on Resume Builder:</p>
                <div style="margin: 24px 0; padding: 16px; background-color: #f0fdf4; border: 2px dashed #16a34a; border-radius: 12px; display: inline-block;">
                    <span style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #15803d;">${otpCode}</span>
                </div>
                <p style="color: #6b7280; font-size: 13px;">This code is valid for <strong>15 minutes</strong>. Enter it on the website to set a new password.</p>
                <p style="color: #9ca3af; font-size: 12px; margin-top: 16px;">If you didn't request this code, please ignore this email.</p>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
};

/**
 * Send contact us message email to Bhuma Sumanth via SMTP
 */
export const sendContactEmail = async ({ name, email, message }) => {
    const mailOptions = {
        from: `"Resume Builder Contact" <${process.env.SMTP_USER}>`,
        to: 'bhumasumanth2006@gmail.com',
        replyTo: email,
        subject: `New Contact Message from ${name} - Resume Builder`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
                <h2 style="color: #16a34a; margin-bottom: 12px; border-bottom: 2px solid #16a34a; padding-bottom: 8px;">New Contact Submission</h2>
                <p style="color: #374151; font-size: 14px;"><strong>From:</strong> ${name} (&lt;${email}&gt;)</p>
                <p style="color: #374151; font-size: 14px;"><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                <div style="margin-top: 16px; padding: 16px; background-color: #f9fafb; border-left: 4px solid #16a34a; border-radius: 6px;">
                    <p style="color: #1f2937; font-size: 14px; white-space: pre-wrap; margin: 0;">${message}</p>
                </div>
                <p style="color: #9ca3af; font-size: 12px; margin-top: 20px;">You can reply directly to this email to answer ${name}.</p>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
};
