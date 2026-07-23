import React, { useEffect, useState } from 'react'
import { FilePenLineIcon, PlusIcon, TrashIcon, UploadCloud, PencilIcon, XIcon, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import AtsAnalyzerModal from '../components/AtsAnalyzerModal';

const Dashboard = () => {
  const colors = ["#9333ea", "#d97706", "#dc2626", "#0284c7", "#16a34a"];

  const [allResumes, setAllResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);

  const [showCreateResume, setShowCreateResume] = useState(false);
  const [showUploadResume, setShowUploadResume] = useState(false);
  const [showAtsModal, setShowAtsModal] = useState(false);

  const [title, setTitle] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [editResumeId, setEditResumeId] = useState('');

  const { token, user } = useAuth();
  const navigate = useNavigate();

  const loadAllResumes = async () => {
    try {
      setLoadingResumes(true);
      const res = await fetch(`${API_BASE_URL}/api/users/resumes`, {
        headers: { 'Authorization': token }
      });
      const data = await res.json();
      if (res.ok) {
        setAllResumes(data.resumes || []);
      }
    } catch (err) {
      console.error('Failed to load resumes:', err);
    } finally {
      setLoadingResumes(false);
    }
  };

  const createResume = async (event) => {
    event.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/resumes/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ title })
      });
      const data = await res.json();
      if (res.ok && data.resume) {
        setShowCreateResume(false);
        setTitle('');
        navigate(`/app/builder/${data.resume._id}`);
      } else {
        alert(data.message || 'Failed to create resume');
      }
    } catch (err) {
      alert('Error creating resume: ' + err.message);
    }
  };

  const editTitle = async (event) => {
    event.preventDefault();
    try {
      const targetResume = allResumes.find(r => r._id === editResumeId);
      if (!targetResume) return;

      const updatedData = { ...targetResume, title };

      const res = await fetch(`${API_BASE_URL}/api/resumes/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ resumeId: editResumeId, resumeData: JSON.stringify(updatedData) })
      });
      const data = await res.json();
      if (res.ok) {
        setAllResumes(prev => prev.map(r => r._id === editResumeId ? { ...r, title } : r));
        setEditResumeId('');
        setTitle('');
      } else {
        alert(data.message || 'Failed to update title');
      }
    } catch (err) {
      alert('Error updating title: ' + err.message);
    }
  };

  const deleteResume = async (resumeId) => {
    const confirm = window.confirm('Are you sure you want to delete this resume?');
    if (confirm) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/resumes/delete/${resumeId}`, {
          method: 'DELETE',
          headers: { 'Authorization': token }
        });
        if (res.ok) {
          setAllResumes(prev => prev.filter(r => r._id !== resumeId));
        } else {
          alert('Failed to delete resume');
        }
      } catch (err) {
        alert('Error deleting resume: ' + err.message);
      }
    }
  };

  useEffect(() => {
    if (token) {
      loadAllResumes();
    }
  }, [token]);

  return (
    <div>
      <div className='max-w-7xl mx-auto px-4 py-8'>
        <p className='text-2xl font-medium mb-6 bg-gradient-to-r from-slate-600 to-slate-700 bg-clip-text text-transparent sm:hidden'>
          Welcome, {user?.name || 'User'}
        </p>

        <div className='flex flex-wrap gap-4'>
          <button onClick={() => { setShowCreateResume(true) }} className='w-full bg-white sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 text-slate-600 border border-dashed border-slate-300 group hover:border-indigo-500 hover:shadow-lg transition-all duration-300 cursor-pointer'>
            <PlusIcon className='size-11 transition-all duration-300 p-2.5 bg-gradient-to-br from-indigo-300 to-indigo-500 text-white rounded-full' />
            <p className='text-sm group-hover:text-indigo-600 transition-all duration-300'>Create Resume</p>
          </button>

          <button onClick={() => { setShowAtsModal(true) }} className='w-full bg-white sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 text-slate-600 border border-dashed border-slate-300 group hover:border-emerald-500 hover:shadow-lg transition-all duration-300 cursor-pointer'>
            <Sparkles className='size-11 transition-all duration-300 p-2.5 bg-gradient-to-br from-emerald-400 to-emerald-600 text-white rounded-full' />
            <p className='text-sm group-hover:text-emerald-600 transition-all duration-300 font-medium text-center px-1'>ATS Resume Analyzer</p>
          </button>
        </div>

        <hr className='border-slate-300 my-6 sm:w-[305px]' />

        {loadingResumes ? (
          <div className="text-slate-500 text-sm py-4">Loading your resumes...</div>
        ) : allResumes.length === 0 ? (
          <div className="text-slate-500 text-sm py-4">No resumes found. Click "Create Resume" to get started!</div>
        ) : (
          <div className='grid grid-cols-2 sm:flex flex-wrap gap-4'>
            {allResumes.map((resume, index) => {
              const baseColor = colors[index % colors.length];
              return (
                <button onClick={() => { navigate(`/app/builder/${resume._id}`) }} key={resume._id || index} className='relative w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 border group hover:shadow-lg transition-all duration-300 cursor-pointer' style={{ background: `linear-gradient(135deg,${baseColor}10,${baseColor}40`, borderColor: baseColor + '40' }}>
                  <FilePenLineIcon className='size-7 group-hover:scale-105 transition-all' style={{ color: baseColor }} />
                  <p className='text-sm group-hover:scale-105 transition-all px-2 text-center truncate w-full' style={{ color: baseColor }}>{resume.title}</p>
                  <p className='absolute bottom-1 text-[11px] text-slate-400 group-hover:text-slate-500 transition-all duration-300 px-2 text-center' style={{ color: baseColor + '90' }}>
                    Updated on {new Date(resume.updatedAt || Date.now()).toLocaleDateString()}
                  </p>
                  <div className='absolute top-1 right-1 group-hover:flex items-center hidden' onClick={(e) => { e.stopPropagation() }}>
                    <TrashIcon onClick={() => { deleteResume(resume._id) }} className='size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors' />
                    <PencilIcon className='size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors' onClick={() => { setEditResumeId(resume._id); setTitle(resume.title) }} />
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {showCreateResume && (
          <form onSubmit={createResume} onClick={() => { setShowCreateResume(false) }} className='fixed inset-0 bg-black/70 backdrop-blur bg-opacity-50 z-10 flex items-center justify-center'>
            <div className='relative bg-slate-50 border shadow-md rounded-lg w-full max-w-sm p-6' onClick={e => e.stopPropagation()}>
              <h2 className='text-xl font-bold mb-4'>Create a Resume</h2>
              <input type="text" placeholder='Enter Resume title' onChange={(e) => { setTitle(e.target.value) }} value={title} className='w-full px-4 py-2 mb-4 focus:border-green-600 ring-green-600' required />
              <button className='w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors'>
                Create Resume
              </button>
              <XIcon className='absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors' onClick={() => { setShowCreateResume(false); setTitle('') }
              } />
            </div>
          </form>
        )}

        {editResumeId && (
          <form onSubmit={editTitle} onClick={() => { setEditResumeId('') }} className='fixed inset-0 bg-black/70 backdrop-blur bg-opacity-50 z-10 flex items-center justify-center'>
            <div className='relative bg-slate-50 border shadow-md rounded-lg w-full max-w-sm p-6' onClick={e => e.stopPropagation()}>
              <h2 className='text-xl font-bold mb-4'>Edit Resume Title</h2>
              <input type="text" placeholder='Enter Resume title' onChange={(e) => { setTitle(e.target.value) }} value={title} className='w-full px-4 py-2 mb-4 focus:border-green-600 ring-green-600' required />
              <button className='w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors'>
                Update
              </button>
              <XIcon className='absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors' onClick={() => { setEditResumeId(''); setTitle('') }
              } />
            </div>
          </form>
        )}

        {showAtsModal && (
          <AtsAnalyzerModal onClose={() => setShowAtsModal(false)} />
        )}
      </div>
    </div>
  )
}

export default Dashboard