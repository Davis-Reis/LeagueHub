const VERIFICATION_EMAIL_TEMPLATE = (code) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Email Verification</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background:#111827;color:#ffffff;padding:20px;text-align:center;">
              <h2 style="margin:0;">Local Sports League Manager</h2>
              <p style="margin:5px 0 0;font-size:14px;">Verify Your Email</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:30px;text-align:center;color:#333;">
              <p style="font-size:16px;margin-bottom:20px;">
                Thank you for signing up! Please use the verification code below to complete your registration.
              </p>

              <div style="display:inline-block;padding:15px 25px;border:2px dashed #d1d5db;border-radius:8px;margin-bottom:20px;">
                <span style="font-size:28px;letter-spacing:6px;font-weight:bold;color:#111827;">
                  ${code}
                </span>
              </div>

              <p style="font-size:14px;color:#555;margin-top:10px;">
                This code will expire in 24 hours.
              </p>

              <p style="font-size:12px;color:#999;margin-top:30px;">
                If you did not create this account, you can safely ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:15px;text-align:center;font-size:12px;color:#888;">
              © ${new Date().getFullYear()} Local Sports League Manager
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

module.exports = { VERIFICATION_EMAIL_TEMPLATE };
