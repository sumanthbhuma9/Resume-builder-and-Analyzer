import Resume from '../models/Resume.js';
import imagekit from "../configs/ImageKit.js";
import fs from 'fs';
import { analyzeResumeWithNLP } from '../services/atsAnalyzer.js';
import { enhanceSummaryWithGemini } from '../services/aiService.js';

//controller for creating a new resume
//POST: /api/resume/create


export const createResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { title } = req.body;

        //Create new resume
        const newResume = await Resume.create({ userId, title })
        //return success message
        return res.status(201).json({ message: "Resume created successfully", resume: newResume })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

//controller for deleting a resume
//DELETE: /api/resumes/delete
export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;
        await Resume.findOneAndDelete({userId,_id:resumeId})

        //return success message
        return res.status(200).json({ message: "Resume deleted successfully"})
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

//get user resume by id
//GET: /api/resumes/get
export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;
        const resume = await Resume.findOne({userId,_id:resumeId})
        if(!resume){
            return res.status(404).json({ message: "Resume not found" })
        }
        resume.__v = undefined;
        resume.createdAt = undefined;
        resume.updatedAt = undefined;

        return res.status(200).json({resume})
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}
//get user resume by id public
//GET: /api/resumes/public

export const getPublicResumeById = async (req, res) => {
    try{
        const {resumeId} = req.params;
        const resume = await Resume.findOne({public:true,_id:resumeId})
        if(!resume){
            return res.status(404).json({message:"Resume not found"})
        }
        return res.status(200).json({resume})
    } catch(error) {
        return res.status(400).json({message:error.message})
    }
}

//controller for updating a resume
//PUT: /api/resumes/update

export const updateResume = async (req,res)=>{
    try{
        const userId = req.userId;
        const {resumeId,resumeData,removeBackground} = req.body;
        const image = req.file;

        let resumeDataCopy = typeof resumeData === 'string' ? JSON.parse(resumeData) : (resumeData || {});

        if(image){
            try {
                const ikPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY || '';
                const ikUrlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT || '';

                // Only attempt ImageKit upload if properly configured
                if (ikPrivateKey && ikUrlEndpoint && !ikUrlEndpoint.includes('your_imagekit_id')) {
                    const fileBuffer = fs.readFileSync(image.path);
                    const base64File = fileBuffer.toString('base64');

                    const transformation = "w-300,h-300,fo-face,z-0.75" +
                        (removeBackground === 'true' || removeBackground === true ? ',e-bgremove' : '');

                    const response = await imagekit.upload({
                        file: base64File,
                        fileName: `resume_${Date.now()}.png`,
                        folder: "user-resumes",
                        transformation: { pre: transformation }
                    });
                    if (!resumeDataCopy.personal_info) resumeDataCopy.personal_info = {};
                    resumeDataCopy.personal_info.image = response.url;
                } else {
                    // ImageKit not configured — store image as base64 data URL in DB
                    const fileBuffer = fs.readFileSync(image.path);
                    const base64 = fileBuffer.toString('base64');
                    const mimeType = image.mimetype || 'image/png';
                    if (!resumeDataCopy.personal_info) resumeDataCopy.personal_info = {};
                    resumeDataCopy.personal_info.image = `data:${mimeType};base64,${base64}`;
                }
            } catch (imgError) {
                console.error("Image upload error:", imgError.message);
                // On error, store as base64 fallback
                try {
                    const fileBuffer = fs.readFileSync(image.path);
                    const base64 = fileBuffer.toString('base64');
                    const mimeType = image.mimetype || 'image/png';
                    if (!resumeDataCopy.personal_info) resumeDataCopy.personal_info = {};
                    resumeDataCopy.personal_info.image = `data:${mimeType};base64,${base64}`;
                } catch (e) { /* skip image if all fails */ }
            } finally {
                if (fs.existsSync(image.path)) {
                    fs.unlinkSync(image.path);
                }
            }
        }

        const resume = await Resume.findOneAndUpdate({userId, _id: resumeId}, resumeDataCopy, {new: true});
        if (!resume) {
            return res.status(404).json({ message: "Resume not found or unauthorized" });
        }
        return res.status(200).json({message:'Saved successfully', resume})
    }catch(error){
        return res.status(400).json({message:error.message})
    }
}

//controller for ATS Resume Analysis (NLP)
//POST: /api/resumes/analyze
export const analyzeResume = async (req, res) => {
    try {
        const { jobDescription } = req.body;
        const resumeFile = req.file;

        if (!resumeFile && !req.body.resumeText) {
            return res.status(400).json({ message: "Please upload a resume PDF or provide resume text" });
        }
        if (!jobDescription) {
            return res.status(400).json({ message: "Please provide a target Job Description" });
        }

        let pdfInput = req.body.resumeText || '';
        if (resumeFile) {
            pdfInput = fs.readFileSync(resumeFile.path);
        }

        const analysisResult = await analyzeResumeWithNLP(pdfInput, jobDescription);

        // Cleanup temporary uploaded file
        if (resumeFile && fs.existsSync(resumeFile.path)) {
            fs.unlinkSync(resumeFile.path);
        }

        return res.status(200).json({
            message: "ATS Analysis complete",
            analysis: analysisResult
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(400).json({ message: error.message });
    }
};

//controller for AI Enhance professional summary using Gemini
//POST: /api/resumes/ai-enhance
export const aiEnhanceSummary = async (req, res) => {
    try {
        const { currentSummary, profession, skills } = req.body;

        const enhancedSummary = await enhanceSummaryWithGemini(
            currentSummary || '',
            profession || '',
            skills || []
        );

        return res.status(200).json({ message: 'Summary enhanced successfully', enhancedSummary });
    } catch (error) {
        console.error('AI enhance error:', error);
        return res.status(500).json({ message: 'AI enhancement failed. Please try again.' });
    }
};