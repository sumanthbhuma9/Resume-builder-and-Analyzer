import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeftIcon, Briefcase, FolderIcon, Sparkles, User, FileText, GraduationCap, ChevronLeft, ChevronRight, Share2Icon, EyeIcon, EyeOffIcon, DownloadIcon } from 'lucide-react';
import PersonalInfoForm from '../components/PersonalInfoForm';
import ResumePreview from '../components/ResumePreview';
import TemplateSelector from '../components/TemplateSelector';
import ColorPicker from '../components/ColorPicker';
import ProfessionalSummary from '../components/ProfessionalSummary';
import ExperienceForm from '../components/ExperienceForm';
import EducationForm from '../components/EducationForm';
import ProjectForm from '../components/ProjectForm';
import SkillsForm from '../components/SkillsForm';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import Loader from '../components/Loader';

const ResumeBuilder = () => {
  const { resumeId } = useParams();
  const { token } = useAuth();

  const [resumeData, setResumeData] = useState({
    _id: resumeId || '',
    title: '',
    personal_info: {},
    professional_summary: '',
    experience: [],
    education: [],
    project: [],
    skills: [],
    template: "classic",
    accent_color: "#3B82F6",
    public: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const sections = [
    { id: "personal", name: "Personal Info", icon: User },
    { id: "summary", name: "Summary", icon: FileText },
    { id: "experience", name: "Experience", icon: Briefcase },
    { id: "education", name: "Education", icon: GraduationCap },
    { id: "projects", name: "Projects", icon: FolderIcon },
    { id: "skills", name: "Skills", icon: Sparkles },
  ];

  const activeSection = sections[activeSectionIndex];

  const loadResumeData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/resumes/get/${resumeId}`, {
        headers: { 'Authorization': token }
      });
      const data = await res.json();
      if (res.ok && data.resume) {
        setResumeData(data.resume);
      }
    } catch (err) {
      console.error('Error fetching resume:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (resumeId && token) {
      loadResumeData();
    }
  }, [resumeId, token]);

  useEffect(() => {
    if (resumeData?.title) document.title = resumeData.title;
  }, [resumeData?.title]);

  const saveResumeData = async (updatedData = resumeData) => {
    setSaving(true);
    setSaveMessage('');
    try {
      const formData = new FormData();
      formData.append('resumeId', resumeId);
      formData.append('resumeData', JSON.stringify(updatedData));
      formData.append('removeBackground', removeBackground);

      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch(`${API_BASE_URL}/api/resumes/update`, {
        method: 'PUT',
        headers: {
          'Authorization': token
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        if (data.resume) setResumeData(data.resume);
        setSaveMessage('Saved successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        alert(data.message || 'Failed to save resume');
      }
    } catch (err) {
      alert('Error saving resume: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const changeResumeVisibility = async () => {
    const newPublicState = !resumeData.public;
    const updated = { ...resumeData, public: newPublicState };
    setResumeData(updated);
    await saveResumeData(updated);
  };

  const handleShare = () => {
    const frontendUrl = window.location.href.split('/app/')[0];
    const resumeUrl = frontendUrl + '/view/' + resumeData._id;
    if (navigator.share) {
      navigator.share({ url: resumeUrl, title: resumeData.title });
    } else {
      navigator.clipboard.writeText(resumeUrl).then(() => {
        alert('Link copied to clipboard!');
      });
    }
  };

  const downloadResume = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader />
      </div>
    );
  }

  return (
    <div>
      <div className='max-w-7xl mx-auto px-4 py-6'>
        <Link to={'/app'} className='inline-flex gap-2 items-center text-slate-500 hover:text-slate-700 transition-all'>
          <ArrowLeftIcon className='size-4' />Back to Dashboard
        </Link>
      </div>

      <div className='max-w-7xl mx-auto px-4 pb-8'>
        <div className='grid lg:grid-cols-12 gap-8'>
          {/* Left Form Panel */}
          <div className='relative lg:col-span-5 rounded-lg overflow-hidden'>
            <div className='bg-white rounded-lg shadow-sm border border-gray-200 p-6 pt-1'>
              {/* Progress bar */}
              <hr className='absolute top-0 left-0 right-0 border-2 border-gray-200' />
              <hr className='absolute top-0 left-0 h-1 bg-gradient-to-r from-green-500 to-green-600 border-none transition-all duration-300' style={{ width: `${(activeSectionIndex * 100) / (sections.length - 1)}%` }} />

              <div className='flex justify-between items-center mb-6 border-b border-gray-300 py-1'>
                <div className='flex items-center gap-2'>
                  <TemplateSelector selectedTemplate={resumeData.template} onChange={(template) => setResumeData(prev => ({ ...prev, template }))} />
                  <ColorPicker selectedColor={resumeData.accent_color} onChange={(color) => setResumeData(prev => ({ ...prev, accent_color: color }))} />
                </div>
                <div className='flex items-center'>
                  {activeSectionIndex !== 0 && (
                    <button onClick={() => setActiveSectionIndex((prevIndex) => Math.max(prevIndex - 1, 0))} className='flex items-center gap-1 p-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all'>
                      <ChevronLeft className='size-4' /> Previous
                    </button>
                  )}
                  <button onClick={() => setActiveSectionIndex((prevIndex) => Math.min(prevIndex + 1, sections.length - 1))} className={`flex items-center gap-1 p-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all ${activeSectionIndex === sections.length - 1 && 'opacity-50'}`} disabled={activeSectionIndex === sections.length - 1}>
                    Next <ChevronRight className='size-4' />
                  </button>
                </div>
              </div>

              {/* Form Content */}
              <div className='space-y-6'>
                {activeSection.id === 'personal' && (
                  <PersonalInfoForm
                    data={resumeData.personal_info || {}}
                    onChange={(data) => setResumeData(prev => ({ ...prev, personal_info: data }))}
                    removeBackground={removeBackground}
                    setRemoveBackground={setRemoveBackground}
                    setImageFile={setImageFile}
                  />
                )}
                {activeSection.id === 'summary' && (
                  <ProfessionalSummary
                    data={resumeData.professional_summary || ''}
                    onChange={(data) => setResumeData(prev => ({ ...prev, professional_summary: data }))}
                    resumeData={resumeData}
                  />
                )}
                {activeSection.id === 'experience' && (
                  <ExperienceForm
                    data={resumeData.experience || []}
                    onChange={(data) => setResumeData(prev => ({ ...prev, experience: data }))}
                  />
                )}
                {activeSection.id === 'education' && (
                  <EducationForm
                    data={resumeData.education || []}
                    onChange={(data) => setResumeData(prev => ({ ...prev, education: data }))}
                  />
                )}
                {activeSection.id === 'projects' && (
                  <ProjectForm
                    data={resumeData.project || []}
                    onChange={(data) => setResumeData(prev => ({ ...prev, project: data }))}
                  />
                )}
                {activeSection.id === 'skills' && (
                  <SkillsForm
                    data={resumeData.skills || []}
                    onChange={(data) => setResumeData(prev => ({ ...prev, skills: data }))}
                  />
                )}
              </div>

              <div className="flex items-center gap-4 mt-6">
                <button onClick={() => saveResumeData()} disabled={saving} className='bg-gradient-to-br from-green-100 to-green-200 ring-green-300 text-green-600 ring hover:ring-green-400 transition-all rounded-md px-6 py-2 text-sm font-medium disabled:opacity-50 cursor-pointer'>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                {saveMessage && <span className="text-xs text-green-600 font-medium">{saveMessage}</span>}
              </div>
            </div>
          </div>

          {/* Right Live Preview Panel */}
          <div className="lg:col-span-7 max-lg:mt-6">
            <div className='relative w-full mb-3'>
              <div className='flex items-center justify-end gap-2'>
                {resumeData.public && (
                  <button onClick={handleShare} className='flex items-center p-2 px-4 gap-2 text-xs bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-lg ring-blue-300 hover:ring transition-colors cursor-pointer'>
                    <Share2Icon className='size-4' />
                    Share
                  </button>
                )}
                <button onClick={changeResumeVisibility} className='flex items-center p-2 px-4 gap-2 text-xs bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600 rounded-lg ring-purple-300 rounded-lg hover:ring transition-colors cursor-pointer'>
                  {resumeData.public ? <EyeIcon className='size-4' /> : <EyeOffIcon className='size-4' />}
                  {resumeData.public ? "public" : "private"}
                </button>
                <button onClick={downloadResume} className='flex items-center py-2 px-6 gap-2 text-xs bg-gradient-to-br from-green-100 to-green-200 text-green-600 rounded-lg ring-green-300 hover:ring transition-colors cursor-pointer'>
                  <DownloadIcon className='size-4' />Download
                </button>
              </div>
            </div>

            {/* Resume Preview Component */}
            <ResumePreview data={resumeData} template={resumeData.template} accentColor={resumeData.accent_color} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResumeBuilder