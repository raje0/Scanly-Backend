import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";

//Resister 
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if(userExists) {
            return res.status(400).json({ message: "User already exits" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create( {
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email
        });
    } catch(e) {
        res.status(500).json( {message: e.message} )
    }
};

// Login

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if(!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
            return res.status(400).json({ message: "Invalid Password" });
        }

        const token = jwt.sign( 
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" } 
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch(e) {
        res.status(500).json( {message: e.message})
    } 
};

// --- FORGOT PASSWORD ---
export const forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if(!user) {
            return res.status(404).json({ message: "There is no user with that email." });
        }

        const resetToken = crypto.randomBytes(20).toString("hex");
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
        await user.save();

        const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password/${resetToken}`;
        const message = `
            <h2>Password Reset Request</h2>
            <p>You requested a password reset for your ResumeAI Account</p>
            <p>Click this link to reset your password: <a href="${resetUrl}">${resetUrl}</a></p>
            <p><em>This Link is valid for 15 minutes.</em></p>
        `;

        try {
            await sendEmail({ email: user.email, subject: "Password Reset Token", message});
            res.status(200).json({ message: "Email sent successfully!!" });
        } catch(e) {
            console.log("❌ EMAIL SENDING ERROR:", e);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
            return res.status(500).json({ message: "Email could not be sent." });
        }
    } catch(e) {
         console.log("❌ FORGOT PASSWORD CRASH:", e);
        res.status(500).json({ message: e.message });
    }
}


// --- RESET PASSWORD ---

export const resetPassword = async(req, res) => {
    try{
        const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
          });
      
          if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
          }
          const hashedNewPassword = await bcrypt.hash(req.body.password, 10);
            user.password = hashedNewPassword;
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();

        res.status(200).json({ message: "Password updated successfully!" });
    } catch (e) {
        res.status(500).json({ message: e.message })
    }
}