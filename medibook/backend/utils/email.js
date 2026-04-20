const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
    port: process.env.EMAIL_PORT || 2525,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

exports.sendAppointmentConfirmation = async ({ to, patientName, doctorName, date, time, appointmentId }) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: `"MediBook" <${process.env.EMAIL_FROM || 'noreply@medibook.com'}>`,
    to,
    subject: '✅ Appointment Confirmed - MediBook',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc;">
        <div style="background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🏥 MediBook</h1>
          <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 15px;">Your Health, Our Priority</p>
        </div>
        <div style="background: white; padding: 40px 30px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
          <h2 style="color: #0f172a; margin: 0 0 20px;">Appointment Confirmed! 🎉</h2>
          <p style="color: #475569; line-height: 1.6;">Dear <strong>${patientName}</strong>,</p>
          <p style="color: #475569; line-height: 1.6;">Your appointment has been successfully booked. Here are your appointment details:</p>
          <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 10px; padding: 24px; margin: 24px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #64748b; font-size: 14px;">Appointment ID</td><td style="padding: 8px 0; font-weight: 700; color: #0f172a;">#${appointmentId}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b; font-size: 14px;">Doctor</td><td style="padding: 8px 0; font-weight: 600; color: #0f172a;">Dr. ${doctorName}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b; font-size: 14px;">Date</td><td style="padding: 8px 0; font-weight: 600; color: #0f172a;">${date}</td></tr>
              <tr><td style="padding: 8px 0; color: #64748b; font-size: 14px;">Time</td><td style="padding: 8px 0; font-weight: 600; color: #0EA5E9;">${time}</td></tr>
            </table>
          </div>
          <div style="background: #fef3c7; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
            <p style="margin: 0; color: #92400e; font-size: 14px;">⚠️ <strong>Reminder:</strong> Please arrive 10-15 minutes before your scheduled time. Bring your medical records and insurance card.</p>
          </div>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">If you need to cancel or reschedule, please do so at least 24 hours in advance through the MediBook portal.</p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL}/patient/appointments" style="background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">View Appointment</a>
          </div>
        </div>
        <p style="text-align: center; color: #94a3b8; font-size: 12px; margin: 20px 0;">© 2024 MediBook. All rights reserved.</p>
      </div>
    `
  };
  await transporter.sendMail(mailOptions);
};

exports.sendAppointmentStatusUpdate = async ({ to, patientName, status, doctorName, date, time }) => {
  const transporter = createTransporter();
  const statusColors = { confirmed: '#10b981', rejected: '#ef4444', cancelled: '#f59e0b' };
  const color = statusColors[status] || '#0EA5E9';
  await transporter.sendMail({
    from: `"MediBook" <${process.env.EMAIL_FROM}>`,
    to,
    subject: `Appointment ${status.charAt(0).toUpperCase() + status.slice(1)} - MediBook`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">🏥 MediBook</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
          <h2 style="color: ${color};">Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}</h2>
          <p>Dear <strong>${patientName}</strong>, your appointment with <strong>Dr. ${doctorName}</strong> on <strong>${date}</strong> at <strong>${time}</strong> has been <strong style="color:${color}">${status}</strong>.</p>
          <a href="${process.env.CLIENT_URL}/patient/appointments" style="background: #0EA5E9; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block; margin-top: 16px;">View Appointments</a>
        </div>
      </div>
    `
  });
};

exports.sendWelcomeEmail = async ({ to, name, role }) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"MediBook" <${process.env.EMAIL_FROM}>`,
    to,
    subject: '🎉 Welcome to MediBook!',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">🏥 MediBook</h1>
        </div>
        <div style="background: white; padding: 40px 30px; border-radius: 0 0 12px 12px;">
          <h2>Welcome, ${name}! 🎉</h2>
          <p>Your ${role} account has been successfully created on MediBook.</p>
          <p>Start exploring the platform and managing your healthcare journey with ease.</p>
          <a href="${process.env.CLIENT_URL}" style="background: #0EA5E9; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block; margin-top: 16px;">Go to MediBook</a>
        </div>
      </div>
    `
  });
};
