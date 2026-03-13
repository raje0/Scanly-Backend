import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password:{ 
            type: String,
            require: true,
        },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
        
    },{ timestamps: true }
);

export default mongoose.model("User", userSchema);