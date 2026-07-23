import React from 'react'
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight } from 'lucide-react';

const CallToAction = () => {
  const { token } = useAuth();
  return (
    <div id='cta' className="border-y border-dashed border-slate-200 w-full max-w-5xl mx-auto px-10 sm:px-16 mt-28">
        <div className="flex flex-col md:flex-row text-center md:text-left items-center justify-between gap-8 px-3 md:px-10 border-x border-dashed border-slate-200 py-20 -mt-10 -mb-10 w-full">
            <p className="text-xl font-medium max-w-sm">Build a Professional Resume That Helps You Stand Out and Get Hired</p>
            <Link 
              to={token ? "/app" : "/login?state=register"}
              className="flex items-center gap-2 rounded-xl py-3 px-6 bg-green-600 hover:bg-green-700 transition text-white font-semibold shadow-md hover:shadow-lg active:scale-95 cursor-pointer shrink-0"
            >
                <span>{token ? 'Go to Dashboard' : 'Get Started Free'}</span>
                <ArrowRight className="size-5" />
            </Link>
        </div>
    </div>
  );
}

export default CallToAction