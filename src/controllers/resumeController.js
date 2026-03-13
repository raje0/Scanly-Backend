import Resume from "../models/Resume.js";
import pdf from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

export const uploadResume = async (req, res) => {
  try {

    console.log("Upload route hit");

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log("File name:", req.file.originalname);

    let extractedText = "";

    const mimetype = req.file.mimetype;

    if (mimetype === "application/pdf") {

      const data = await pdf(req.file.buffer);
      extractedText = data.text;

    } else if (
      mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {

      const result = await mammoth.extractRawText({
        buffer: req.file.buffer
      });

      extractedText = result.value;

    } else {

      return res.status(400).json({
        message: "Only PDF and DOCX files supported"
      });

    }

    console.log("Text extracted length:", extractedText.length);

    const resume = await Resume.create({
      user: req.user.id,
      originalFileName: req.file.originalname,
      extractedText
    });

    console.log("Resume saved:", resume._id);

    res.json({
      resumeId: resume._id
    });

  } catch (error) {

    console.error("UPLOAD ERROR:", error);

    res.status(500).json({
      message: error.message
    });

  }
};