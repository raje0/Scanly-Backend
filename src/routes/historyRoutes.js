import express, { json } from "express";
import protect from "../middleware/authMiddleware.js";
import Analysis from "../models/Analysis.js";
import Resume from "../models/Resume.js"; 

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const history = await Analysis.find({ user: req.user._id })
    .sort({ createdAt: -1 });

  res.json(history);
});

export default router;

router.get("/:id", protect, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate("resume", "originalFileName");

    if(!analysis) {
      return res.status(404).json({ message: "Analysis not found"});
    }

    res.json(analysis);

  } catch(e) {
    res.status(500).json({ message: e.message });
  }
})

router.delete("/:id", protect, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if(!analysis) {
      return res.status(404).json({ message: "Analysis not found" })
    }

    if (analysis.resume) {
      await Resume.findByIdAndDelete(analysis.resume);
    }

    await Analysis.findByIdAndDelete(analysis._id);

    res.json({ message: "Analysis and Resume Deleted Successfully" })
  } catch(e) {
    res.status(500).json({ message: e.message });
  }
})

router.put("/:id", protect, async (req, res) => {
  try {
    const { jobDescription } = req.body;

    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!analysis) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    if (jobDescription) {
      analysis.jobDescription = jobDescription;
    }

    await analysis.save();

    res.json({ message: "Analysis updated successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});