import React, { useState } from 'react';
import { XIcon, UploadCloud, Sparkles, CheckCircle2, AlertTriangle, Lightbulb, FileText, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const AtsAnalyzerModal = ({ onClose }) => {
    const { token } = useAuth();
    const [pdfFile, setPdfFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [analysis, setAnalysis] = useState(null);

    const handleAnalyze = async (e) => {
        e.preventDefault();
        setError('');

        if (!pdfFile) return setError('Please select a resume PDF file.');
        if (!jobDescription.trim()) return setError('Please enter a target job description.');

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('resume', pdfFile);
            formData.append('jobDescription', jobDescription);

            const res = await fetch(`${API_BASE_URL}/api/resumes/analyze`, {
                method: 'POST',
                headers: { 'Authorization': token },
                body: formData
            });

            const data = await res.json();
            if (res.ok && data.analysis) {
                setAnalysis(data.analysis);
            } else {
                throw new Error(data.message || 'Analysis failed');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return { ring: 'text-emerald-600 bg-emerald-50 border-emerald-300', bar: 'bg-emerald-500', label: 'Excellent' };
        if (score >= 60) return { ring: 'text-amber-600 bg-amber-50 border-amber-300', bar: 'bg-amber-500', label: 'Good' };
        if (score >= 40) return { ring: 'text-orange-600 bg-orange-50 border-orange-300', bar: 'bg-orange-500', label: 'Fair' };
        return { ring: 'text-rose-600 bg-rose-50 border-rose-300', bar: 'bg-rose-500', label: 'Low' };
    };

    const categoryLabel = (key) => key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

    const getSuggestionStyle = (type) => {
        switch (type) {
            case 'success': return 'bg-emerald-50 border-emerald-200 text-emerald-800';
            case 'warning': return 'bg-amber-50 border-amber-200 text-amber-800';
            case 'error': return 'bg-rose-50 border-rose-200 text-rose-800';
            case 'skill-gap': return 'bg-indigo-50 border-indigo-200 text-indigo-800';
            default: return 'bg-gray-50 border-gray-200 text-gray-700';
        }
    };

    const scoreInfo = analysis ? getScoreColor(analysis.atsScore) : null;

    return (
        <div className='fixed inset-0 bg-black/70 backdrop-blur z-50 flex items-center justify-center p-4 overflow-y-auto' onClick={onClose}>
            <div className='relative bg-white border border-gray-200 shadow-2xl rounded-2xl w-full max-w-2xl p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto' onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className='absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors'>
                    <XIcon size={20} />
                </button>

                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-emerald-100 rounded-xl text-emerald-600">
                        <BarChart3 size={22} />
                    </div>
                    <div>
                        <h2 className='text-xl font-bold text-gray-900'>ATS Resume Analyzer</h2>
                        <p className="text-xs text-gray-500">Powered by NLP — TF-IDF · Porter Stemmer · Skill Gap Analysis</p>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start gap-2">
                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}

                {!analysis ? (
                    <form onSubmit={handleAnalyze} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Upload Resume (PDF)</label>
                            <label className='flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-emerald-500 hover:bg-emerald-50/50 cursor-pointer transition-all text-center'>
                                <UploadCloud className='size-10 text-gray-400 mb-2' />
                                {pdfFile ? (
                                    <p className='text-sm font-semibold text-emerald-700'>✓ {pdfFile.name}</p>
                                ) : (
                                    <>
                                        <p className='text-sm text-gray-600 font-medium'>Click to upload or drag & drop</p>
                                        <p className='text-xs text-gray-400 mt-1'>PDF files up to 5MB</p>
                                    </>
                                )}
                                <input type="file" accept=".pdf" className="hidden" onChange={(e) => setPdfFile(e.target.files[0])} />
                            </label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Target Job Description</label>
                            <textarea
                                rows={6}
                                placeholder="Paste the full job description here. Include required skills, responsibilities, and qualifications for the most accurate analysis..."
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {loading ? (
                                <><Sparkles size={16} className="animate-spin" /> Analyzing with NLP...</>
                            ) : (
                                <><Sparkles size={16} /> Run ATS Analysis</>
                            )}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-5">

                        {/* Score Card */}
                        <div className={`p-5 rounded-2xl border ${scoreInfo.ring}`}>
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <span className="text-xs uppercase tracking-wider font-semibold opacity-70">ATS Compatibility Score</span>
                                    <div className="text-5xl font-black mt-0.5">{analysis.atsScore}<span className="text-2xl">%</span></div>
                                    <span className="text-xs font-semibold opacity-80">{scoreInfo.label} Match</span>
                                </div>
                                <div className="text-right text-xs space-y-1.5 opacity-80">
                                    <div><span className="font-bold text-base">{analysis.matchedSkills?.length || 0}</span> Skills Matched</div>
                                    <div><span className="font-bold text-base">{analysis.missingSkills?.length || 0}</span> Skills Missing</div>
                                    <div><span className="font-bold text-base">{analysis.keywordMatchPercent || 0}%</span> Keyword Overlap</div>
                                    <div><span className="font-bold text-base">{analysis.wordCount || 0}</span> Words</div>
                                </div>
                            </div>
                            {/* Score Bar */}
                            <div className="w-full bg-white/50 rounded-full h-2.5 mt-1">
                                <div
                                    className={`${scoreInfo.bar} h-2.5 rounded-full transition-all duration-700`}
                                    style={{ width: `${analysis.atsScore}%` }}
                                />
                            </div>
                        </div>

                        {/* Matched Skills */}
                        {analysis.matchedSkills?.length > 0 && (
                            <div>
                                <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5 mb-2">
                                    <CheckCircle2 className="size-4 text-emerald-600" /> Matched Skills ({analysis.matchedSkills.length})
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {analysis.matchedSkills.map((skill, i) => (
                                        <span key={i} className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-medium rounded-full border border-emerald-200">
                                            ✓ {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Missing Skills */}
                        {analysis.missingSkills?.length > 0 && (
                            <div>
                                <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5 mb-2">
                                    <AlertTriangle className="size-4 text-amber-500" /> Missing Skills ({analysis.missingSkills.length})
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {analysis.missingSkills.map((skill, i) => (
                                        <span key={i} className="px-2.5 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full border border-amber-200">
                                            ✗ {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Skill Gap by Category */}
                        {analysis.skillGapByCategory && Object.keys(analysis.skillGapByCategory).length > 0 && (
                            <div>
                                <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5 mb-3">
                                    <Target className="size-4 text-indigo-600" /> Skill Gap Analysis by Category
                                </h4>
                                <div className="space-y-2">
                                    {Object.entries(analysis.skillGapByCategory).map(([cat, skills]) => (
                                        <div key={cat} className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl">
                                            <p className="text-xs font-bold text-indigo-700 mb-1.5">📌 {categoryLabel(cat)}</p>
                                            <div className="flex flex-wrap gap-1">
                                                {skills.map((s, i) => (
                                                    <span key={i} className="px-2 py-0.5 bg-white text-indigo-700 border border-indigo-200 text-xs rounded-full">
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recommendations */}
                        <div>
                            <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-1.5 mb-2">
                                <Lightbulb className="size-4 text-yellow-500" /> AI Recommendations
                            </h4>
                            <div className="space-y-2">
                                {(analysis.suggestions || []).map((item, i) => {
                                    const isObj = typeof item === 'object';
                                    const type = isObj ? item.type : 'info';
                                    const text = isObj ? item.text : item;
                                    return (
                                        <div key={i} className={`p-3 rounded-lg border text-xs ${getSuggestionStyle(type)}`}>
                                            {text}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex gap-3 pt-1">
                            <button
                                onClick={() => { setAnalysis(null); setPdfFile(null); setJobDescription(''); }}
                                className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-all text-sm cursor-pointer"
                            >
                                Analyze Another
                            </button>
                            <button
                                onClick={onClose}
                                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all text-sm cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AtsAnalyzerModal;
