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

module.exports = { sendVerificationEmail };
