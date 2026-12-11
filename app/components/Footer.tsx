import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="relative w-full bg-[#06050a] border-t border-white/10 text-white pt-12 pb-8 px-6 z-20 font-sans select-none">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 mb-12">
        
        {/* Column 1: Our Social Links */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <h3 className="text-xl sm:text-2xl font-bold font-space-grotesk tracking-tight text-white mb-6 uppercase">
            Our Social Links
          </h3>
          <div className="flex flex-col gap-4">
            <a
              href="https://www.facebook.com/mathsntechclub/"
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-3 text-lg sm:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target group"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#00FFDF]/50 group-hover:bg-[#00FFDF]/10 transition-all duration-300">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </div>
              <span className="font-medium tracking-wide">mathsntechclub</span>
            </a>

            <a
              href="https://www.instagram.com/mntc.nitd/"
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-3 text-lg sm:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target group"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#00FFDF]/50 group-hover:bg-[#00FFDF]/10 transition-all duration-300">
                <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </div>
              <span className="font-medium tracking-wide">mntc.nitd</span>
            </a>

            <a
              href="https://www.linkedin.com/company/maths-n-tech-club-nit-durgapur/"
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-3 text-lg sm:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target group"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#00FFDF]/50 group-hover:bg-[#00FFDF]/10 transition-all duration-300">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </div>
              <span className="font-medium tracking-wide">mathsntechclub</span>
            </a>
          </div>
        </div>

        {/* Column 2: Contact Us On */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <h3 className="text-xl sm:text-2xl font-bold font-space-grotesk tracking-tight text-white mb-6 uppercase">
            Contact Us On
          </h3>
          <div className="flex flex-col gap-4">
            <a
              href="tel:+919555459764"
              className="flex items-center gap-3 text-base md:text-lg lg:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target group"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#00FFDF]/50 group-hover:bg-[#00FFDF]/10 transition-all duration-300">
                <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <span className="font-medium tracking-wide">+91-9555459764 (Vishesh)</span>
            </a>

            <a
              href="tel:+917365006122"
              className="flex items-center gap-3 text-base md:text-lg lg:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target group"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#00FFDF]/50 group-hover:bg-[#00FFDF]/10 transition-all duration-300">
                <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <span className="font-medium tracking-wide">+91-7365006122 (Jeet)</span>
            </a>

            <a
              href="mailto:mntcnitd@gmail.com"
              className="flex items-center gap-3 text-base md:text-lg lg:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target group"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#00FFDF]/50 group-hover:bg-[#00FFDF]/10 transition-all duration-300">
                <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <span className="font-medium tracking-wide">mntcnitd@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Column 3: Visit Our Other Pages */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <h3 className="text-xl sm:text-2xl font-bold font-space-grotesk tracking-tight text-white mb-6 uppercase">
            Visit Our Other Pages
          </h3>
          <div className="flex flex-col gap-3">
            <Link
              href="/events"
              className="text-lg sm:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target font-medium tracking-wide"
            >
              Events
            </Link>
            <Link
              href="/team"
              className="text-lg sm:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target font-medium tracking-wide"
            >
              Our Team
            </Link>
            <Link
              href="/about"
              className="text-lg sm:text-xl text-gray-300 hover:text-[#00FFDF] transition-colors duration-300 cursor-target font-medium tracking-wide"
            >
              About Us
            </Link>
          </div>
        </div>

      </div>

      {/* Separator Line */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-white/15 to-transparent mb-6 max-w-7xl mx-auto"></div>

      {/* Copyright Notice */}
      <div className="text-center text-base sm:text-lg text-gray-400 font-medium tracking-wider font-space-grotesk">
        &copy; All rights reserved by MNTC
      </div>
    </footer>
  );
}
