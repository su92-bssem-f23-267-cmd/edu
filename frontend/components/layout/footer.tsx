'use client';

import React from 'react';
import Link from 'next/link';
import { GraduationCap, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-350 border-t border-slate-800" id="contact">
      {/* Upper Footer: Branding & Newsletter */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary-blue text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
              <GraduationCap size={24} />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white">
              Edu<span className="text-primary-blue">Pulse</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Empowering tuition institutes and schools with a unified platform for smart scheduling, performance analytics, online exams, and parent-teacher collaboration.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-blue hover:text-white transition-all duration-300 text-slate-400" aria-label="Facebook">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
              </svg>
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-blue hover:text-white transition-all duration-300 text-slate-400" aria-label="Twitter">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-blue hover:text-white transition-all duration-300 text-slate-400" aria-label="Instagram">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-blue hover:text-white transition-all duration-300 text-slate-400" aria-label="LinkedIn">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-6">Institute</h4>
          <ul className="space-y-4 text-sm font-medium">
            <li>
              <Link href="#features" className="hover:text-primary-blue transition-colors">Features</Link>
            </li>
            <li>
              <Link href="#why-us" className="hover:text-primary-blue transition-colors">Why Choose Us</Link>
            </li>
            <li>
              <Link href="#testimonials" className="hover:text-primary-blue transition-colors">Testimonials</Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-primary-blue transition-colors">Staff Portal</Link>
            </li>
          </ul>
        </div>

        {/* Newsletter form */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-6">Stay Updated</h4>
          <p className="text-sm text-slate-400 mb-4 leading-relaxed">
            Subscribe to our newsletter to receive the latest updates, tips, and training resources.
          </p>
          <form onSubmit={(e) => e.preventDefault()} className="relative">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl outline-none text-white text-sm focus:border-primary-blue placeholder:text-slate-500 transition-all pr-12"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 w-9 bg-primary-blue hover:bg-blue-600 transition-colors rounded-lg flex items-center justify-center text-white cursor-pointer"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Footer: Credits */}
      <div className="bg-slate-950/80 py-6 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} EduPulse Institute. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Support Center</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
