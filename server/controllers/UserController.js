import User from "../models/User.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Resume from "../models/Resume.js";
import { sendResetEmail, sendContactEmail } from '../services/emailService.js';

const generateToken = (userId)=>{
    const token = jwt.sign({userId},process.env.JWT_SECRET,{expiresIn:'7d'})
    return token;
}
//Controller for user registration
//POST:/api/users/register

export const registerUser = async (req,res)=>{
    try{
        const {name,email,password} = req.body;

        //Check if required fields are present
        if(!name || !email || !password){
          return res.status(400).json({message: 'Missing required fields'})  
        }  
        //check if user already exists
        const user = await User.findOne({email})
        if(user){
            return res.status(400).json({message: 'User already exists'})
        }
        //Create new user
        const hashedPassword = await bcrypt.hash(password,10)
        const newUser = await User.create({
            name,email,password:hashedPassword
        })
        //return success message
        const token = generateToken(newUser._id)
        newUser.password = undefined;
        return res.status(201).json({message:"User created successfully",token,user:newUser})
    } catch(error){
        return res.status(400).json({message:error.message})
    }

}
//Controller for user login
//POST:/api/users/login

export const loginUser = async (req,res)=>{
    try{
        const {email,password} = req.body;

        if (!email || !password) {
            return res.status(400).json({message: 'Email and password are required'})
        }

        //check if user exists
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({message: 'Invalid email or password'})
        }
        //check if password is correct
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({message:"Invalid email or password"})
        }
        
        //return success message
        const token = generateToken(user._id)
        user.password = undefined;

        return res.status(200).json({message:"Login Successful",token,user})

    } catch(error){
        return res.status(400).json({message:error.message})
    }
}

//controller for getting user by id
//GET: /api/users/data

export const getUserById = async (req,res) =>{
    try{
        const userId = req.userId;

        //check if user exists
        const user = await User.findById(userId)
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        //return user
        user.password = undefined;
        return res.status(200).json({user})
    }catch(error){
        return res.status(400).json({message:error.message})
    }
}

//cotroller for getting user resumes
//GET :/api/users/resumes

export const getUserResumes = async (req,res) =>{
    try{
        const userId = req.userId;

        //return user resumes
        const resumes = await Resume.find({userId})
        return res.status(200).json({resumes})
    } catch(error) {
        return res.status(400).json({message:error.message})
    }
}

//controller for forgot password
//controller for forgot password (generates 6-digit code)
//POST: /api/users/forgot-password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(200).json({ message: "If this email is registered, a 6-digit verification code has been sent." });
        }

        // Generate 6-digit OTP code
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetPasswordToken = otpCode;
        user.resetPasswordExpires = Date.now() + 900000; // 15 minutes
        await user.save();

        // Send 6-digit code via SMTP
        await sendResetEmail(email, otpCode);

        return res.status(200).json({ message: "6-digit verification code sent to your email address." });
    } catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({ message: "Failed to send reset code. Please try again." });
    }
};

//controller for reset password with 6-digit code
//POST: /api/users/reset-password
export const resetPassword = async (req, res) => {
    try {
        const { token, code, newPassword } = req.body;
        const inputCode = (code || token || '').trim();

        if (!inputCode || !newPassword) {
            return res.status(400).json({ message: "6-digit verification code and new password are required" });
        }

        const user = await User.findOne({
            resetPasswordToken: inputCode,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired 6-digit code" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = "";
        user.resetPasswordExpires = undefined;
        await user.save();

        return res.status(200).json({ message: "Password updated successfully. You can now login with your new password." });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

//controller for contact us submission
//POST: /api/users/contact
export const contactUs = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: "Name, email and message are required" });
        }

        await sendContactEmail({ name, email, message });
        return res.status(200).json({ message: "Thank you! Your message has been sent successfully." });
    } catch (error) {
        console.error('Contact email error:', error);
        return res.status(500).json({ message: "Failed to send message. Please try again." });
    }
};