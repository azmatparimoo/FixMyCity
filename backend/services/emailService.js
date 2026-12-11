const nodemailer = require('nodemailer');

// Configure Nodemailer transporter with environment variables
const createTransporter = () => {
  const host = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.EMAIL_PORT) || 587;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  // Check if credentials are properly set
  if (!user || user === 'your_email@gmail.com' || !pass || pass === 'your_app_password') {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass
    }
  });
};

/**
 * Send OTP Verification Email for Registration
 */
const sendOTP = async (toEmail, otp) => {
  const transporter = createTransporter();

  if (!transporter) {
    return { success: true, mode: 'console', otp };
  }

  const mailOptions = {
    from: `"FixMyCity Support" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'FixMyCity - Your Registration Verification OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; background-color: #0f172a; color: #f8fafc; border-radius: 16px; border: 1px solid #1e293b;">
        <div style="text-align: center; padding-bottom: 15px; border-b: 1px solid #334155;">
          <h2 style="color: #38bdf8; margin: 0;">FixMyCity</h2>
          <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Geo-Tagged Civic Complaint Pipeline</p>
        </div>
        <div style="padding: 20px 0; text-align: center;">
          <p style="font-size: 14px; color: #e2e8f0;">Your verification code for FixMyCity registration is:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #10b981; background: #020617; padding: 12px 24px; border-radius: 12px; display: inline-block; margin: 15px 0; border: 1px solid #059669;">
            ${otp}
          </div>
          <p style="font-size: 12px; color: #94a3b8;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
        </div>
        <div style="text-align: center; border-top: 1px solid #334155; padding-top: 12px; font-size: 11px; color: #64748b;">
          &copy; ${new Date().getFullYear()} FixMyCity. Building cleaner & safer communities together.
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, mode: 'sent' };
  } catch (error) {
    console.error('OTP email send failed:', error);
    throw new Error('Failed to send OTP email. Please check mail server configuration.');
  }
};

/**
 * Send Issue Confirmation Email to Citizen
 */
const sendReportConfirmation = async (toEmail, issue) => {
  if (!toEmail) return;
  const transporter = createTransporter();

  if (!transporter) {
    return { success: true, mode: 'console' };
  }

  const mailOptions = {
    from: `"FixMyCity" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `FixMyCity - Report Received: ${issue.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; background-color: #0f172a; color: #f8fafc; border-radius: 16px; border: 1px solid #1e293b;">
        <div style="border-bottom: 1px solid #334155; pb-12; text-align: center;">
          <h2 style="color: #10b981; margin: 0;">Report Confirmation ✓</h2>
          <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Thank you for contributing to your community!</p>
        </div>
        <div style="padding: 20px 0;">
          <p style="font-size: 14px; color: #e2e8f0;">Hello ${issue.reporter?.name || 'Citizen'},</p>
          <p style="font-size: 14px; color: #cbd5e1; leading-height: 1.5;">
            Your civic complaint has been successfully registered on the FixMyCity Geo-Tagged Pipeline.
          </p>
          <div style="background-color: #020617; padding: 16px; border-radius: 12px; border: 1px solid #334155; margin: 16px 0;">
            <p style="margin: 4px 0; font-size: 13px; color: #38bdf8;"><strong>Title:</strong> ${issue.title}</p>
            <p style="margin: 4px 0; font-size: 13px; color: #cbd5e1;"><strong>Category:</strong> ${issue.category}</p>
            <p style="margin: 4px 0; font-size: 13px; color: #cbd5e1;"><strong>Status:</strong> <span style="color: #f59e0b; font-weight: bold;">${issue.status || 'Pending'}</span></p>
            <p style="margin: 4px 0; font-size: 13px; color: #cbd5e1;"><strong>Location:</strong> ${issue.address || 'Geo-Tagged Pin'}</p>
          </div>
          <p style="font-size: 13px; color: #10b981; font-weight: bold;">
            Thank you for your active contribution to the development and progress of the country!
          </p>
        </div>
        <div style="text-align: center; border-top: 1px solid #334155; padding-top: 12px; font-size: 11px; color: #64748b;">
          &copy; ${new Date().getFullYear()} FixMyCity Civic Tech Pipeline.
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, mode: 'sent' };
  } catch (error) {
    console.error('OTP email send failed:', error);
    throw new Error('Failed to send OTP email. Please check mail server configuration.');
  }
};

/**
 * Send Resolution / Rejection Email Notification to BOTH Citizen and Admin User Emails
 */
const sendResolutionOrRejectionEmail = async (recipients, issue, status, adminComment) => {
  if (!recipients) return;
  const transporter = createTransporter();

  if (!transporter) {
    return { success: true, mode: 'console' };
  }

  const toEmails = Array.isArray(recipients) ? recipients.filter(Boolean).join(', ') : recipients;
  if (!toEmails) return;

  const isResolved = status === 'Resolved';
  const statusColor = isResolved ? '#10b981' : '#ef4444';
  const statusTitle = isResolved ? 'Issue Resolved ✓' : 'Issue Decision: Rejected ✕';

  const mailOptions = {
    from: `"FixMyCity Authority" <${process.env.EMAIL_USER}>`,
    to: toEmails,
    subject: `FixMyCity - Complaint Status Updated: ${status.toUpperCase()} (${issue.title})`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; background-color: #0f172a; color: #f8fafc; border-radius: 16px; border: 1px solid #1e293b;">
        <div style="border-bottom: 1px solid #334155; padding-bottom: 16px; text-align: center;">
          <h2 style="color: ${statusColor}; margin: 0;">${statusTitle}</h2>
          <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Municipal Action Pipeline Dispatch Notification</p>
        </div>
        <div style="padding: 20px 0;">
          <p style="font-size: 14px; color: #e2e8f0;">Dear Citizen & Admin Team,</p>
          <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6;">
            The civic complaint <strong>"${issue.title}"</strong> has been processed by the Municipal Authority.
          </p>

          <div style="background-color: #020617; padding: 18px; border-radius: 12px; border: 1px solid #334155; margin: 16px 0;">
            <p style="margin: 4px 0; font-size: 13px; color: #38bdf8;"><strong>Complaint:</strong> ${issue.title}</p>
            <p style="margin: 4px 0; font-size: 13px; color: #cbd5e1;"><strong>Category:</strong> ${issue.category}</p>
            <p style="margin: 4px 0; font-size: 13px; color: #cbd5e1;"><strong>Final Handled Status:</strong> <span style="color: ${statusColor}; font-weight: bold; padding: 2px 8px; border-radius: 4px; background: rgba(255,255,255,0.05);">${status}</span></p>
            ${adminComment ? `<p style="margin: 8px 0 0 0; font-size: 12px; color: #94a3b8; font-style: italic;"><strong>Officer Remark:</strong> "${adminComment}"</p>` : ''}
          </div>

          <div style="background-color: #064e3b; padding: 14px; border-radius: 10px; border: 1px solid #059669; margin-top: 20px; text-align: center;">
            <p style="margin: 0; font-size: 13px; color: #ecfdf5; font-weight: bold; line-height: 1.5;">
              🇮🇳 Thank you for your active participation and valuable contribution to the development and progress of the country!
            </p>
          </div>
        </div>
        <div style="text-align: center; border-top: 1px solid #334155; padding-top: 12px; font-size: 11px; color: #64748b;">
          &copy; ${new Date().getFullYear()} FixMyCity Municipal Action Cell. Building a better nation together.
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, mode: 'sent' };
  } catch (error) {
    console.error('OTP email send failed:', error);
    throw new Error('Failed to send OTP email. Please check mail server configuration.');
  }
};

module.exports = {
  sendOTP,
  sendReportConfirmation,
  sendResolutionOrRejectionEmail
};
