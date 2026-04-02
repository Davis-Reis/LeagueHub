const { mailtrapClient, sender } = require("../configs/mailtrap.config");
const { VERIFICATION_EMAIL_TEMPLATE } = require("../templates/email.template");

const sendVerificationEmail = async (email, verificationToken) => {
  const recipient = [{ email }];

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: " Verify your email",
      html: VERIFICATION_EMAIL_TEMPLATE(verificationToken),
      category: "Email Verification",
    });

    console.log("Email sent successfully", response);
  } catch (error) {
    console.error("Error sending verification, Error:", error);
    throw new Error(`Error sending verification email: ${error}`);
  }
};

const sendLeagueInviteEmail = async (email, inviteLink, role) => {
  const recipient = [{ email }];

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "You're invited to join a league!",
      html: `
        <h2>You’ve been invited!</h2>
        <p>You were invited as a <strong>${role}</strong>.</p>
        <p>Click below to join the league:</p>
        <a href="${inviteLink}" target="_blank">Accept Invite</a>
        <p>This link will expire soon.</p>
      `,
      category: "League Invite",
    });

    console.log("Invite email sent:", response);
  } catch (error) {
    console.error("Error sending invite email:", error);
    throw new Error("Failed to send invite email");
  }
};

module.exports = { sendVerificationEmail, sendLeagueInviteEmail };
