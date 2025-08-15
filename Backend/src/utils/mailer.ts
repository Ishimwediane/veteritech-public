import nodemailer from 'nodemailer'

import {createTransport} from "../config/mail-transport";

export async function sendVerificationEmail(email:string,link:string) {
  const transporter = await createTransport()
try{ 
    await transporter.sendMail({
from:process.env.EMAIL_USER,
to:email,
subject:'verify email',
html:`
<h2>welcome</>
<p>verify your email on this link</p>
<a href="${link}">${link}</a>
<p>this link expire in 24 hours.</p>
`,
})
}catch(error){
  console.error('failed to sending verification emeil:',error)
  throw new Error('Reset email could not be send please try again')
}

}

export async function sendResetPasswordEmail (email: string, resetLink: string)  {
  const  transporter = await createTransport();
try{
    await transporter.sendMail({
from:process.env.EMAIL_USER,
to:email,
subject:'reset password',
html:`
<h2>Reset password her</h2>
<a href="${resetLink}">${resetLink}</a>
<p>link will be expired in 24 hours</p>
`
  })
}catch(error){
  console.error('failed sending reset password email:',error);
  throw new Error('password can not be reseted please try again')
}

}







interface SendEmailParams {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function createEmailTemplate({ name, email, subject, message }: SendEmailParams): string {
  return `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <p><strong>Message:</strong></p>
    <p>${message}</p>
    <hr />
    <p>Received on: ${new Date().toLocaleString()}</p>
  `;
}

export const sendEmail = async ({ name, email, subject, message }: SendEmailParams) => {
  try {
    const transporter = await createTransport(); // ✅ This must NOT be an async function

    // Verify SMTP connection
    await transporter.verify();

    // Prepare mail options
    const mailOptions: nodemailer.SendMailOptions = {
      from: `"Veteritech Contact Form" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Send to yourself
      replyTo: email,
      subject: `Veteritech Contact: ${subject}`,
      html: createEmailTemplate({ name, email, subject, message }),
      text: `
New Contact Form Submission

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

Timestamp: ${new Date().toLocaleString()}
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Failed to send email');
  }
};

export const sendAccountEmail = async ({ to, name, email, password }: { to: string, name: string, email: string, password: string }) => {
  try {
    const transporter = await createTransport();
    await transporter.sendMail({
      from: `"Veteritech" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Your Veteritech Account',
      html: `
        <h2>Welcome to Veteritech!</h2>
        <p>Hello ${name},</p>
        <p>Your account has been created.</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Password:</strong> ${password}</p>
        <p>Please log in and change your password after your first login.</p>
      `
    });
  } catch (error) {
    console.error('Failed to send account email:', error);
    throw new Error('Failed to send account email');
  }
};


