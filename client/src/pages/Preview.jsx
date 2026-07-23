import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ResumePreview from '../components/ResumePreview';
import Loader from '../components/Loader';
import { ArrowLeftIcon } from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';

const Preview = () => {
  const { resumeId } = useParams();
  const [resumeData, setResumeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicResume = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/resumes/public/${resumeId}`);
        const data = await res.json();
        if (res.ok && data.resume) {
          setResumeData(data.resume);
          if (data.resume.title) document.title = data.resume.title;
        } else {
          setResumeData(null);
        }
      } catch (err) {
        console.error('Failed to fetch public resume:', err);
        setResumeData(null);
      } finally {
        setIsLoading(false);
      }
    };

    if (resumeId) {
      fetchPublicResume();
    }
  }, [resumeId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />
      </div>
    );
  }

  return resumeData ? (
    <div className='bg-slate-100 min-h-screen py-10'>
      <div className='max-w-3xl mx-auto'>
        <ResumePreview data={resumeData} template={resumeData.template} accentColor={resumeData.accent_color} classes='py-4 bg-white shadow-md rounded-md' />
      </div>
    </div>
  ) : (
    <div className='flex flex-col items-center justify-center h-screen bg-slate-50'>
      <p className='text-center text-4xl text-slate-400 font-medium'>Resume not found or is private</p>
      <a href="/" className='mt-6 bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-2.5 flex items-center transition-colors font-medium text-sm'>
        <ArrowLeftIcon className='mr-2 size-4' />
        Go to home page
      </a>
    </div>
  );
}

export default Preview