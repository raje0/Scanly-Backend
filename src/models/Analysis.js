import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true
    },
    jobDescription: {
      type: String,
      required: true
    },
    atsScore: Number,
    breakdown: Object,
    matchedSkills: [String],
    missingSkills: [String],
    suggestions: [String]
  },
  { timestamps: true }
);

export default mongoose.model("Analysis", analysisSchema);