import React from 'react';
import { Mail, Phone, User, MapPin } from 'lucide-react';

const Footer = () => {
    return (
        <>
            <footer className="overflow-hidden py-16 px-6 md:px-16 lg:px-24 xl:px-32 text-[13px] text-gray-500 bg-gradient-to-r from-white via-green-100/60 to-white mt-20 border-t border-gray-200">
                <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-10 md:gap-16">
                    
                    {/* Brand Section */}
                    <div className="max-w-sm">
                        <a href="/">
                            <img src="/logo.svg" alt="logo" className='h-11 w-auto mb-4'/>
                        </a>
                        <p className="text-slate-600 leading-relaxed mb-4">
                            Build, enhance, and analyze professional ATS-friendly resumes effortlessly using AI.
                        </p>
                    </div>

                    {/* Quick Navigation Links */}
                    <div>
                        <p className="text-slate-800 font-bold mb-3">Navigation</p>
                        <ul className="space-y-2">
                            <li><a href="#" className="hover:text-green-600 transition">Home</a></li>
                            <li><a href="#features" className="hover:text-green-600 transition">Features</a></li>
                            <li><a href="#testimonials" className="hover:text-green-600 transition">Testimonials</a></li>
                            <li><a href="#contact" className="hover:text-green-600 transition">Contact Us</a></li>
                        </ul>
                    </div>

                    {/* Contact Info Section */}
                    <div id="footer-contact">
                        <p className="text-slate-800 font-bold mb-3">Contact Support</p>
                        <ul className="space-y-2 text-slate-600">
                            <li className="flex items-center gap-2">
                                <User className="size-4 text-green-600 shrink-0" />
                                <span className="font-semibold text-slate-800">Bhuma Sumanth</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail className="size-4 text-green-600 shrink-0" />
                                <a href="mailto:bhumasumanth2006@gmail.com" className="hover:text-green-600 transition">
                                    bhumasumanth2006@gmail.com
                                </a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="size-4 text-green-600 shrink-0" />
                                <a href="tel:+918328579509" className="hover:text-green-600 transition">
                                    +91 8328579509
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <p className="text-slate-800 font-bold mb-3">Legal</p>
                        <ul className="space-y-2">
                            <li><a href="#" className="hover:text-green-600 transition">Privacy Policy</a></li>
                            <li><a href="#" className="hover:text-green-600 transition">Terms of Service</a></li>
                        </ul>
                    </div>

                </div>

                <div className="max-w-7xl mx-auto border-t border-gray-200 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
                    <p>© 2026 Resume Builder & ATS Analyzer. Developed by <span className="font-semibold text-slate-700">Bhuma Sumanth</span>.</p>
                    <div className="flex gap-4">
                        <a href="mailto:bhumasumanth2006@gmail.com" className="hover:text-green-600">Email Support</a>
                        <a href="tel:+918328579509" className="hover:text-green-600">Call Us</a>
                    </div>
                </div>
            </footer>
        </>
    );
};

export default Footer;