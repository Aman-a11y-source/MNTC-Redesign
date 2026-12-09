"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "../components/ScrollReveal";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { eventsList, EventItem } from "./eventsData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Events() {
  const containerRef = useRef<HTMLDivElement>(null);

  const aarohanEvents = useMemo(() => eventsList.filter(ev => ev.category === "AAROHAN EVENTS"), []);
  const workshopEvents = useMemo(() => eventsList.filter(ev => ev.category === "WORKSHOPS"), []);
  const financeEvents = useMemo(() => eventsList.filter(ev => ev.category === "FINANCE EVENTS"), []);
  const funEvents = useMemo(() => eventsList.filter(ev => ev.category === "FUN EVENTS"), []);
  const hackathonEvents = useMemo(() => eventsList.filter(ev => ev.category === "HACKATHON"), []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const aarohanCards = gsap.utils.toArray(".aarohan-card");
      if (aarohanCards.length > 0) {
        gsap.fromTo(aarohanCards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".aarohan-grid",
              start: "top bottom-=10%",
              toggleActions: "play none none reverse"
            }
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const getTagColor = (cat: string) => {
    switch (cat) {
      case "AAROHAN EVENTS":
        return "text-[#00FFDF] border-cyan-500/30 bg-cyan-500/10";
      case "WORKSHOPS":
        return "text-[#10B981] border-emerald-500/30 bg-emerald-500/10";
      case "FINANCE EVENTS":
        return "text-[#F59E0B] border-amber-500/30 bg-amber-500/10";
      case "FUN EVENTS":
        return "text-[#EF4444] border-red-500/30 bg-red-500/10";
      case "HACKATHON":
        return "text-[#8B5CF6] border-purple-500/30 bg-purple-500/10";
      default:
        return "text-[#00FFDF] border-cyan-500/30 bg-cyan-500/10";
    }
  };

  const getGlowClass = (cat: string) => {
    switch (cat) {
      case "AAROHAN EVENTS":
        return "border-[#00FFDF]/30 hover:border-[#00FFDF] hover:shadow-[0_0_20px_rgba(0,255,223,0.2)]";
      case "WORKSHOPS":
        return "border-[#10B981]/30 hover:border-[#10B981] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]";
      case "FINANCE EVENTS":
        return "border-[#F59E0B]/30 hover:border-[#F59E0B] hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]";
      case "FUN EVENTS":
        return "border-[#EF4444]/30 hover:border-[#EF4444] hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]";
      case "HACKATHON":
        return "border-[#8B5CF6]/30 hover:border-[#8B5CF6] hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]";
      default:
        return "border-white/10 hover:border-white/30";
    }
  };

  const EventCard = ({ item }: { item: EventItem }) => (
    <div
      className={`glass-panel p-4 sm:p-6 flex flex-row items-center gap-4 sm:gap-5 transition-all duration-300 hover:-translate-y-1 border w-full h-full min-h-[200px] sm:min-h-[230px] rounded-2xl ${getGlowClass(
        item.category
      )}`}
    >
      {item.image && (
        <div className="relative w-28 sm:w-36 h-28 sm:h-36 flex-shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/40">
          <Image
            fill
            src={item.image}
            alt={item.title}
            className="object-cover transition-transform duration-500 hover:scale-105"
            sizes="(max-w-768px) 30vw, 15vw"
          />
        </div>
      )}

      <div className="flex-1 flex flex-col justify-between h-full min-w-0">
        <div>
          <div className="mb-1.5 flex items-center">
            <span className={`text-xs sm:text-sm font-extrabold tracking-widest uppercase px-2.5 py-0.5 rounded-md border ${getTagColor(item.category)}`}>
              {item.category}
            </span>
          </div>

          <h3 className="text-lg sm:text-2xl font-bold font-space-grotesk tracking-tight text-white line-clamp-1">
            {item.title}
          </h3>

          <p className="text-sm sm:text-base font-semibold tracking-wider font-space-grotesk text-[#00FFDF] mb-1.5">
            {item.date}
          </p>

          <p className="text-gray-300 text-base sm:text-xl leading-snug line-clamp-2 mb-2">
            {item.description}
          </p>
        </div>

        <Link
          href={`/events/${item.id}`}
          className="inline-flex items-center text-base sm:text-lg font-bold tracking-wider text-[#00FFDF] hover:underline cursor-pointer gap-1 group mt-auto"
        >
          Learn More 
          <span className="transition-transform group-hover:translate-x-1">&gt;</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="min-h-screen bg-[#08070d] text-white pb-32 relative overflow-hidden">
      <div className="absolute top-10 right-10 w-96 h-96 bg-[#7C3AED] rounded-full mix-blend-screen filter blur-[135px] opacity-15 pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#00FFDF] rounded-full mix-blend-screen filter blur-[125px] opacity-10 pointer-events-none"></div>

      <div className="text-center pt-12 mb-16 relative z-10">
        <ScrollReveal baseOpacity={0.05} baseRotation={3} blurStrength={6} textClassName="text-5xl md:text-7xl font-black tracking-tight font-space-grotesk text-white uppercase">
          Events Calendar
        </ScrollReveal>
        <div className="w-24 h-1 bg-gradient-to-r from-[#7C3AED] to-[#00FFDF] mx-auto mt-4 rounded-full"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col gap-16 sm:gap-24">
        <div>
          <div className="mb-6 sm:mb-8 border-l-4 border-[#00FFDF] pl-4">
            <span className="text-xs font-bold tracking-widest text-[#00FFDF] uppercase bg-cyan-500/10 px-3 py-1.5 rounded-md border border-cyan-500/20">Annual Fest</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-space-grotesk text-white mt-2 uppercase">Aarohan Flagship Events</h2>
          </div>
          <div className="aarohan-grid grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {aarohanEvents.map((item) => (
              <div key={item.id} className="aarohan-card flex">
                <EventCard item={item} />
              </div>
            ))}
          </div>
        </div>

        {workshopEvents.length > 0 && (
          <div>
            <div className="mb-6 sm:mb-8 border-l-4 border-[#10B981] pl-4">
              <span className="text-xs font-bold tracking-widest text-[#10B981] uppercase bg-emerald-500/10 px-3 py-1.5 rounded-md border border-emerald-500/20">Skill Building</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-space-grotesk text-white mt-2 uppercase">Learning Workshops</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {workshopEvents.map((item) => (
                <div key={item.id} className="flex">
                  <EventCard item={item} />
                </div>
              ))}
            </div>
          </div>
        )}

        {financeEvents.length > 0 && (
          <div>
            <div className="mb-6 sm:mb-8 border-l-4 border-[#F59E0B] pl-4">
              <span className="text-xs font-bold tracking-widest text-[#F59E0B] uppercase bg-amber-500/10 px-3 py-1.5 rounded-md border border-amber-500/20">Market Simulations</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-space-grotesk text-white mt-2 uppercase">Financial Events</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {financeEvents.map((item) => (
                <div key={item.id} className="flex">
                  <EventCard item={item} />
                </div>
              ))}
            </div>
          </div>
        )}

        {hackathonEvents.length > 0 && (
          <div>
            <div className="mb-6 sm:mb-8 border-l-4 border-[#8B5CF6] pl-4">
              <span className="text-xs font-bold tracking-widest text-[#8B5CF6] uppercase bg-purple-500/10 px-3 py-1.5 rounded-md border border-purple-500/20">Competitive Coding</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-space-grotesk text-white mt-2 uppercase">Ideations & Hackathons</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {hackathonEvents.map((item) => (
                <div key={item.id} className="flex">
                  <EventCard item={item} />
                </div>
              ))}
            </div>
          </div>
        )}

        {funEvents.length > 0 && (
          <div>
            <div className="mb-6 sm:mb-8 border-l-4 border-[#EF4444] pl-4">
              <span className="text-xs font-bold tracking-widest text-[#EF4444] uppercase bg-red-500/10 px-3 py-1.5 rounded-md border border-red-500/20">Interactive Challenges</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-space-grotesk text-white mt-2 uppercase">Fun Events</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {funEvents.map((item) => (
                <div key={item.id} className="flex">
                  <EventCard item={item} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}