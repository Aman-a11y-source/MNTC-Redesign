"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { eventsList } from "../eventsData";
import ScrollReveal from "../../components/ScrollReveal";

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params?.id as string;

  const event = eventsList.find((e) => e.id === eventId || encodeURIComponent(e.id) === eventId);

  if (!event) {
    return (
      <div className="min-h-screen bg-[#08070d] text-white flex flex-col items-center justify-center p-6">
        <h1 className="text-4xl font-bold font-space-grotesk mb-4">Event Not Found</h1>
        <p className="text-gray-400 mb-8">The requested event could not be found.</p>
        <Link
          href="/events"
          className="px-6 py-3 rounded-full bg-[#00FFDF] text-black font-bold hover:scale-105 transition-transform"
        >
          &larr; Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08070d] text-white pb-32 pt-6 px-4 sm:px-8 relative overflow-hidden font-sans select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#7C3AED] rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-[#00FFDF] rounded-full mix-blend-screen filter blur-[150px] opacity-15 pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Back Link */}
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-lg sm:text-xl font-bold tracking-wider text-gray-400 hover:text-[#00FFDF] transition-colors duration-300 mb-8 cursor-target group"
        >
          <span className="text-2xl transition-transform group-hover:-translate-x-1">&larr;</span>
          <span>Back to Events</span>
        </Link>

        {/* Event Header */}
        <div className="mb-10">
          <ScrollReveal baseOpacity={0.05} baseRotation={2} blurStrength={6} textClassName="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight font-space-grotesk text-white uppercase">
            {event.title}
          </ScrollReveal>
        </div>

        {/* Main Event Details Container */}
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
          
          {/* Left Side: Poster with Cyan Neon Border */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="relative w-full max-w-md aspect-[3/4] rounded-2xl border-2 border-[#00FFDF] p-2 bg-[#0c0b14] shadow-[0_0_35px_rgba(0,255,223,0.25)] group overflow-hidden">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-black/50">
                <Image
                  fill
                  src={event.image}
                  alt={event.title}
                  className="object-contain w-full h-full transition-transform duration-700 group-hover:scale-105"
                  priority
                  sizes="(max-w-768px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>

          {/* Right Side: Event Details */}
          <div className="w-full lg:w-1/2 flex flex-col justify-start">
            
            {/* Category Tag */}
            <div className="mb-4">
              <span className="text-sm sm:text-base font-bold tracking-widest text-[#00FFDF] uppercase bg-cyan-500/10 px-4 py-1.5 rounded-md border border-cyan-500/30">
                {event.category}
              </span>
            </div>

            {/* Date */}
            <p className="text-xl sm:text-2xl font-bold font-space-grotesk tracking-wide text-[#00FFDF] mb-6">
              {event.date}
            </p>

            {/* Full Description */}
            <div className="text-gray-300 text-xl sm:text-2xl lg:text-[28px] leading-relaxed whitespace-pre-line space-y-4 mb-8">
              {event.description}
            </div>

            {/* Explore / Action Button */}
            <div className="pt-2">
              <Link
                href="/events"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-full text-base sm:text-lg font-extrabold tracking-widest text-black bg-[#00FFDF] hover:bg-[#00ddc3] shadow-[0_0_20px_rgba(0,255,223,0.4)] transition-all duration-300 hover:scale-105 cursor-target uppercase"
              >
                Explore More Events &rarr;
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
