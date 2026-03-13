import express from "express";
import cors from "cors"
import authRoutes from "./routes/authRoutes.js"
import testRoutes from "./routes/testRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import analyzeRoutes from "./routes/analyzeRoutes.js";
import historyRoutes from "./routes/historyRoutes.js"
import contactRoutes from "./routes/contactRoutes.js";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("AI Resume Analyzer API Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/analyze", analyzeRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/contact", contactRoutes);


export default app;