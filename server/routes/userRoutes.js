import express from 'express';
import { forgotPassword, getUserById, getUserResumes, loginUser, registerUser, resetPassword, contactUs } from '../controllers/UserController.js';
import protect from '../Middlewares/authMiddleware.js'

const userRouter = express.Router();

userRouter.post('/register',registerUser);
userRouter.post('/login',loginUser);
userRouter.post('/forgot-password', forgotPassword);
userRouter.post('/reset-password', resetPassword);
userRouter.post('/contact', contactUs);
userRouter.get('/data',protect,getUserById);
userRouter.get('/resumes',protect,getUserResumes);

export default userRouter;
