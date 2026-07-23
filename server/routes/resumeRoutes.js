import express from 'express';
import protect from '../Middlewares/authMiddleware.js'
import {analyzeResume, aiEnhanceSummary, createResume, deleteResume, getPublicResumeById, getResumeById, updateResume} from '../controllers/resumeController.js'
import upload from '../configs/multer.js'
const resumeRouter = express.Router();

resumeRouter.post('/create',protect,createResume);
resumeRouter.put('/update',upload.single('image'),protect,updateResume);
resumeRouter.post('/update',upload.single('image'),protect,updateResume);
resumeRouter.delete('/delete/:resumeId',protect,deleteResume);
resumeRouter.post('/delete/:resumeId',protect,deleteResume);
resumeRouter.get('/get/:resumeId',protect,getResumeById);
resumeRouter.post('/get/:resumeId',protect,getResumeById);
resumeRouter.get('/public/:resumeId',getPublicResumeById);
resumeRouter.post('/public/:resumeId',getPublicResumeById);
resumeRouter.post('/analyze',upload.single('resume'),protect,analyzeResume);
resumeRouter.post('/ai-enhance',protect,aiEnhanceSummary);



export default resumeRouter