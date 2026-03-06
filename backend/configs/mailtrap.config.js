const { MailtrapClient } = require("mailtrap");
const dotenv = require("dotenv");

dotenv.config();

const TOKEN = process.env.MAILTRAP_TOKEN;

const mailtrapClient = new MailtrapClient({
  token: TOKEN,
  sandbox: true,
  testInboxId: [TOKEN], // Go to your MailTrap account >
                        // Sandboxes > API > CTRL F/CMD F "testinboxid"
                        // > copy the number in front and paste here
});

const sender = {
  email: "hello@example.com",
  name: "Mailtrap Test",
};

module.exports = { mailtrapClient, sender };
