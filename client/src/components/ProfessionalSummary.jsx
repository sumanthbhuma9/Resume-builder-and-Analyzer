import { Sparkles, AlertCircle } from 'lucide-react'
import React, { useState } from 'react'
import { useAuth, API_BASE_URL } from '../context/AuthContext'

const ProfessionalSummary = ({ data, onChange, resumeData }) => {
  const { token } = useAuth()
  const [enhancing, setEnhancing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleAiEnhance = async () => {
    setEnhancing(true)
    setErrorMsg('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/resumes/ai-enhance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({
          currentSummary: data || '',
          profession: resumeData?.personal_info?.profession || '',
          skills: resumeData?.skills || []
        })
      })
      const result = await res.json()
      if (res.ok && result.enhancedSummary) {
        // Directly set the improved text into the textarea — no popup
        onChange(result.enhancedSummary)
      } else {
        setErrorMsg(result.message || 'AI enhancement failed. Please try again.')
      }
    } catch (err) {
      setErrorMsg('Could not connect to AI service. Make sure the server is running.')
    } finally {
      setEnhancing(false)
    }
  }

  return (
    <div className='space-y-4'>
        <div className='flex items-center justify-between'>
            <div>
                <h3 className='flex items-center gap-2 text-lg font-semibold text-gray-900'>Professional Summary</h3>
                <p className='text-sm text-gray-500'>Add summary for your resume here</p>
            </div>
            <button
              onClick={handleAiEnhance}
              disabled={enhancing}
              className='flex items-center gap-2 px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
            >
              <Sparkles className={`size-4 ${enhancing ? 'animate-spin' : ''}`}/>
              {enhancing ? 'Enhancing...' : 'AI Enhance'}
            </button>
        </div>

        {/* Error message shown inline — no popup */}
        {errorMsg && (
          <div className='flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700'>
            <AlertCircle className='size-4 mt-0.5 shrink-0'/>
            <span>{errorMsg}</span>
          </div>
        )}

        {enhancing && (
          <div className='flex items-center gap-2 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-700'>
            <Sparkles className='size-4 animate-pulse'/>
            <span>Gemini AI is writing your summary...</span>
          </div>
        )}

        <div>
          <textarea
              value={data || ""}
              onChange={(e) => onChange(e.target.value)}
              rows={7}
              className="w-full p-3 px-4 border text-sm border-gray-300 rounded-lg outline-none transition-colors resize-none focus:ring-1 focus:ring-purple-400 focus:border-purple-400"
              placeholder="Write a compelling professional summary — or click 'AI Enhance' to auto-generate one using Gemini AI."
          />
          <p className='text-xs text-gray-400 mt-1'>Tip: Keep it concise (3-4 sentences). Click AI Enhance to auto-improve using Gemini.</p>
        </div>
    </div>
  )
}

export default ProfessionalSummary