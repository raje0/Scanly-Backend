import { sendEmail } from "../utils/sendEmail.js";

export const submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }

    const emailContent = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <hr />
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `;

    await sendEmail({
      email: process.env.EMAIL_USER, 
      subject: `ResumeAI Contact: ${subject}`,
      message: emailContent,
    });

    res.status(200).json({ message: "Message sent successfully!" });
  } catch (error) {
    console.log("❌ CONTACT FORM ERROR:", error);
    res.status(500).json({ message: "Failed to send message." });
  }
};