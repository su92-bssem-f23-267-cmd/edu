'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  Users,
  Award,
  BookOpen,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  Star,
  CheckCircle,
  Mail,
  Phone,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/ui/button';
import { AnimatedCard, StatCard } from '../components/ui/cards';
import { ROUTE_PATHS } from '../constants';

const STATS = [
  { label: 'Active Students', value: '15,000+', icon: <Users size={20} /> },
  { label: 'Certified Teachers', value: '450+', icon: <BookOpen size={20} /> },
  { label: 'Average Grade Boost', value: '28%', icon: <TrendingUp size={20} /> },
  { label: 'Parent Satisfaction', value: '99.4%', icon: <Award size={20} /> },
];

const FEATURES = [
  {
    title: 'Smart Scheduling',
    description: 'Automated timetable creation, conflict-free class routing, and instant rescheduling notifications for staff and students.',
    icon: <Calendar className="text-blue-600" size={24} />,
    color: 'bg-blue-500/10',
  },
  {
    title: 'Insightful Analytics',
    description: 'Track academic progress, test scores, and attendance patterns with interactive data visualizations for teachers and parents.',
    icon: <TrendingUp className="text-cyan-600" size={24} />,
    color: 'bg-cyan-500/10',
  },
  {
    title: 'Safe Operations & Roles',
    description: 'Role-based accounts protect student records, ensure data boundaries, and streamline admin controls across the whole campus.',
    icon: <ShieldCheck className="text-indigo-600" size={24} />,
    color: 'bg-indigo-500/10',
  },
  {
    title: 'Interactive Learning Tools',
    description: 'Online examination portals, real-time quiz systems, homework distribution, and resource vaults for students.',
    icon: <BookOpen className="text-emerald-600" size={24} />,
    color: 'bg-emerald-500/10',
  },
];

const TESTIMONIALS = [
  {
    quote: 'EduPulse has completely transformed how our tutoring center coordinates sessions. Scheduling takes minutes instead of hours, and parents love the real-time grade notifications.',
    author: 'Elena Rostova',
    role: 'Managing Director, Horizon Academics',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120',
    rating: 5,
  },
  {
    quote: 'As a teacher, tracking assignments across 6 classes was a logistical nightmare. The student portal lets me assign grading in bulk and communicate with parents instantly.',
    author: 'David Vance',
    role: 'Mathematics Specialist, Oakridge High',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=120',
    rating: 5,
  },
  {
    quote: 'Being able to monitor my daughter’s attendance and exam scores in one unified dashboard gives me immense peace of mind. It feels like we are completely connected to her classes.',
    author: 'Sarah Jenkins',
    role: 'Parent of Grade 9 Student',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120',
    rating: 5,
  },
];

export default function Home() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleNextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const handlePrevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 5000);
  };

  return (
    <div className="w-full">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden px-6">
        {/* Background elements */}
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-blue-300/25 rounded-full blur-3xl -z-10 animate-float" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-sky-200/20 rounded-full blur-3xl -z-10 animate-float-reverse" />
        
        {/* Floating Icons Decorator */}
        <div className="hidden lg:block absolute top-28 right-[15%] text-cyan-400 animate-float pointer-events-none opacity-80">
          <div className="glass-panel p-4 rounded-2xl flex items-center gap-3">
            <BookOpen size={28} className="text-primary-blue animate-pulse" />
            <span className="text-xs font-extrabold text-slate-800 tracking-wider">E-Learning Active</span>
          </div>
        </div>

        <div className="hidden lg:block absolute bottom-36 left-[5%] text-indigo-400 animate-float-reverse pointer-events-none opacity-80">
          <div className="glass-panel p-4 rounded-2xl flex items-center gap-3">
            <Calendar size={28} className="text-indigo-600" />
            <span className="text-xs font-extrabold text-slate-800 tracking-wider">Zero Conflicts</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-primary-blue font-bold text-xs"
            >
              <Sparkles size={14} />
              Introducing Next-Gen Education Management
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight"
            >
              The Smart Operating System for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-blue to-cyan-500">Tuition Centers</span> & Schools
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-slate-550 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium"
            >
              Optimize student enrollment, scheduling, live grading updates, examinations, and communication inside one unified, high-fidelity platform. Built for modern classrooms.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 max-w-md mx-auto lg:mx-0"
            >
              <Link href={ROUTE_PATHS.LOGIN} className="w-full sm:w-auto">
                <PrimaryButton className="px-8 py-3.5 flex items-center justify-center gap-2">
                  Get Started Now
                  <ArrowRight size={18} />
                </PrimaryButton>
              </Link>
              <a href="#features" className="w-full sm:w-auto">
                <SecondaryButton className="px-8 py-3.5">
                  See Features
                </SecondaryButton>
              </a>
            </motion.div>
          </div>

          {/* 3D Decorative Shape Graphic */}
          <div className="lg:col-span-5 relative flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative w-80 h-80 md:w-96 md:h-96"
            >
              {/* Outer floating shell */}
              <div className="absolute inset-0 rounded-[40px] bg-gradient-to-tr from-blue-600 to-sky-400 rotate-12 opacity-10 blur-xl animate-float-reverse" />
              
              {/* Central Premium Card */}
              <div className="absolute inset-0 rounded-3xl glass-panel border border-white p-6 shadow-2xl flex flex-col justify-between overflow-hidden animate-float">
                <div className="flex justify-between items-center">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center">
                    <GraduationCap size={20} />
                  </div>
                  <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Class Analytics</span>
                </div>
                
                {/* Simulated Chart/Progress Graphic */}
                <div className="space-y-4 my-auto">
                  <div className="flex justify-between items-end gap-1 h-32">
                    <div className="w-full bg-slate-100 rounded-t-lg h-[45%] hover:bg-blue-300 transition-colors" />
                    <div className="w-full bg-slate-100 rounded-t-lg h-[65%] hover:bg-blue-400 transition-colors" />
                    <div className="w-full bg-primary-blue rounded-t-lg h-[95%] shadow-md shadow-blue-500/20" />
                    <div className="w-full bg-slate-100 rounded-t-lg h-[75%] hover:bg-blue-400 transition-colors" />
                    <div className="w-full bg-cyan-400 rounded-t-lg h-[85%] shadow-md shadow-cyan-500/20" />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>Mon</span>
                    <span>Wed</span>
                    <span>Fri</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100/50 pt-4">
                  <div className="flex items-center gap-2">
                    <Zap size={14} className="text-amber-500 animate-bounce" />
                    <span className="text-xs font-extrabold text-slate-800">Efficiency Up 15%</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600">View Report</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center p-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center mx-auto mb-3">
                  {stat.icon}
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-slate-900">{stat.value}</h3>
                <p className="text-xs md:text-sm font-semibold text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section className="py-24 px-6 bg-slate-50" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-extrabold text-primary-blue uppercase tracking-wider">Features Overview</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Everything You Need to Scale</h2>
            <p className="text-slate-500 font-medium">Say goodbye to spreadsheets. Our all-in-one portal keeps administration simple and transparent.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FEATURES.map((feature, i) => (
              <AnimatedCard key={feature.title} delay={i * 0.1}>
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-900">{feature.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed font-medium">{feature.description}</p>
                  </div>
                </div>
              </AnimatedCard>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="py-24 px-6 bg-white border-t border-slate-100" id="why-us">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-extrabold text-primary-blue uppercase tracking-wider">Why Choose Us</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Crafted for Top-Performing Centers</h2>
              <p className="text-slate-500 leading-relaxed font-medium">
                EduPulse isn&apos;t just about scheduling. We build active feedback systems that close the loop between students, teachers, and parents.
              </p>
              
              <div className="space-y-4 pt-4">
                {[
                  'Lightning-fast onboarding and course management',
                  'Dedicated dashboards optimized for mobile screens',
                  'Customized notifications for grade alerts and fees',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                    <CheckCircle size={18} className="text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <StatCard
                title="Scheduling Conflict Rate"
                value="0.0%"
                icon={<Calendar size={22} />}
                description="Compared to 15% manually"
                trend={{ value: 100, isPositive: true }}
              />
              <StatCard
                title="Parent Response Velocity"
                value="5 min"
                icon={<Users size={22} />}
                description="Average text/chat return speed"
                trend={{ value: 85, isPositive: true }}
              />
              <StatCard
                title="Weekly Administration Saved"
                value="12 hrs"
                icon={<Zap size={22} />}
                description="Recovered time per staff member"
                trend={{ value: 92, isPositive: true }}
              />
              <StatCard
                title="Exam Scoring Velocity"
                value="Instant"
                icon={<Award size={22} />}
                description="Auto-graded assessment sets"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS SECTION */}
      <section className="py-24 px-6 bg-slate-50 border-t border-slate-100" id="testimonials">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          <div className="space-y-3">
            <span className="text-xs font-extrabold text-primary-blue uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Loved by Educators Globally</h2>
          </div>

          <div className="relative glass-panel bg-white p-8 md:p-12 rounded-3xl border border-white shadow-xl text-left">
            <div className="flex gap-1 mb-6">
              {[...Array(TESTIMONIALS[activeTestimonial].rating)].map((_, idx) => (
                <Star key={idx} size={18} className="fill-amber-400 text-amber-400" />
              ))}
            </div>

            <blockquote className="text-lg md:text-xl text-slate-800 leading-relaxed font-semibold mb-8">
              &ldquo;{TESTIMONIALS[activeTestimonial].quote}&rdquo;
            </blockquote>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={TESTIMONIALS[activeTestimonial].avatar}
                  alt={TESTIMONIALS[activeTestimonial].author}
                  className="w-12 h-12 rounded-full object-cover shadow-md border-2 border-white"
                />
                <div>
                  <h4 className="font-extrabold text-slate-900">{TESTIMONIALS[activeTestimonial].author}</h4>
                  <p className="text-xs font-semibold text-slate-500">{TESTIMONIALS[activeTestimonial].role}</p>
                </div>
              </div>

              {/* Slider Arrows */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevTestimonial}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-slate-650 cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleNextTestimonial}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-slate-650 cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONTACT SECTION */}
      <section className="py-24 px-6 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-extrabold text-primary-blue uppercase tracking-wider font-bold">Contact Inquiries</span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Let&apos;s Fuel Your Center&apos;s Growth</h2>
              <p className="text-slate-500 leading-relaxed font-medium">
                Ready to upgrade your tuition institute? Reach out to schedule a live, personalized walkthrough of the full management system.
              </p>
              
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary-blue shrink-0">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Email Us</p>
                    <span className="text-sm font-semibold">support@edupulse.com</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary-blue shrink-0">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Call Support</p>
                    <span className="text-sm font-semibold">+1 (800) 555-0199</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary-blue shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Main Office</p>
                    <span className="text-sm font-semibold">100 Tech Square, Boston, MA</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form Card */}
            <div className="lg:col-span-7">
              <div className="glass-panel bg-white p-8 rounded-3xl border border-white shadow-xl">
                {contactSubmitted ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
                      <CheckCircle size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Message Received!</h3>
                    <p className="text-sm text-slate-550 leading-relaxed font-medium max-w-sm mx-auto">
                      Thank you for your inquiry. A campus coordinator will contact you shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-750 uppercase">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="John Doe"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:bg-white transition-all text-slate-900"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-750 uppercase">Email Address</label>
                        <input
                          type="email"
                          required
                          placeholder="john@example.com"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:bg-white transition-all text-slate-900"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-750 uppercase">Institute Name</label>
                      <input
                        type="text"
                        placeholder="Harvard High, etc."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:bg-white transition-all text-slate-900"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-750 uppercase">Message</label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Tell us about your classes, scheduling constraints, or requested tools..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-blue focus:bg-white transition-all text-slate-900 resize-none"
                      />
                    </div>

                    <PrimaryButton type="submit">Send Message</PrimaryButton>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
