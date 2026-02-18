const { MailtrapClient } = require("mailtrap");
const dotenv = require("dotenv");

dotenv.config();

const TOKEN = process.env.MAILTRAP_TOKEN;

const mailtrapClient = new MailtrapClient({
  token: TOKEN,
  sandbox: true,
  testInboxId: 4391278,
});

const sender = {
  email: "hello@example.com",
  name: "Mailtrap Test",
};

module.exports = { mailtrapClient, sender };
