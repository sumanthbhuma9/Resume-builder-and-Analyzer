import React, { useState } from 'react';
import { Mail, Phone, User, Send, MapPin, CheckCircle2 } from 'lucide-react';

import { API_BASE_URL } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react';

const Contact = () => {
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch(`${API_BASE_URL}/api/users/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const text = await res.text();
            let data = {};
            try {
                data = JSON.parse(text);
            } catch (e) {
                data = { message: 'Server endpoint error. Please restart your backend node server.' };
            }

            if (res.ok) {
                setSubmitted(true);
                setFormData({ name: '', email: '', message: '' });
                setTimeout(() => setSubmitted(false), 5000);
            } else {
                throw new Error(data.message || 'Failed to send message.');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section id="contact" className="py-20 px-6 md:px-16 lg:px-24 xl:px-32 bg-gradient-to-b from-white via-green-50/50 to-white">
            <div className="max-w-6xl mx-auto">

                <div className="text-center max-w-2xl mx-auto mb-14">
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full uppercase tracking-wider">
                        Get In Touch
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 mt-3">
                        Contact & Support
                    </h2>
                    <p className="text-slate-600 text-sm mt-2">
                        Have questions, feedback, or need help with your resume? Reach out to us directly.
                    </p>
                </div>

                <div className="grid md:grid-cols-12 gap-8 items-start">

                    {/* Contact Information Card */}
                    <div className="md:col-span-5 bg-gradient-to-br from-green-600 to-emerald-700 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
                        <div className="absolute -bottom-10 -right-10 size-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

                        <h3 className="text-2xl font-bold mb-2">Contact Information</h3>
                        <p className="text-green-100 text-xs mb-8">Feel free to connect directly via email or mobile.</p>

                        <div className="space-y-6 text-sm">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-white/15 rounded-2xl shrink-0">
                                    <User className="size-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-green-200 uppercase tracking-wider font-semibold">Founder / Developer</p>
                                    <p className="text-base font-semibold mt-0.5">Bhuma Sumanth</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-white/15 rounded-2xl shrink-0">
                                    <Mail className="size-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-green-200 uppercase tracking-wider font-semibold">Email Address</p>
                                    <a href="mailto:bhumasumanth2006@gmail.com" className="text-base font-semibold hover:underline break-all">
                                        bhumasumanth2006@gmail.com
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-white/15 rounded-2xl shrink-0">
                                    <Phone className="size-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-green-200 uppercase tracking-wider font-semibold">Mobile Number</p>
                                    <a href="tel:+918328579509" className="text-base font-semibold hover:underline">
                                        +91 8328579509
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-white/15 rounded-2xl shrink-0">
                                    <MapPin className="size-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-green-200 uppercase tracking-wider font-semibold">Location</p>
                                    <p className="text-base font-semibold">India</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="md:col-span-7 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-800 mb-1">Send a Message</h3>
                        <p className="text-xs text-slate-500 mb-6">We will get back to you as soon as possible.</p>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs flex items-center gap-2">
                                <AlertCircle className="size-5 text-red-600 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        {submitted && (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl text-green-700 text-xs flex items-center gap-2">
                                <CheckCircle2 className="size-5 text-green-600 shrink-0" />
                                <span>Thank you! Your message has been sent successfully.</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Your Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter your name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Your Email</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                                <textarea
                                    rows={4}
                                    required
                                    placeholder="Write your message here..."
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg disabled:opacity-50"
                            >
                                {loading ? (
                                    <>Sending via SMTP...</>
                                ) : (
                                    <><Send className="size-4" /> Send Message</>
                                )}
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default Contact;
