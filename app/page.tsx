"use client";

import Image from "next/image";
import React, { useState, useEffect, useRef, useMemo } from "react";
import ScrollReveal from "./components/ScrollReveal";
import DriftWall from "./components/DriftWall";
import TextType from "./components/TextType";
import FloatingTextBg from "./components/FloatingTextBg";
import TextMarqueeBelt from "./components/TextMarqueeBelt";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const [galleryItems, setGalleryItems] = useState(() => {
    const photos = [
      "/images/landing-gallery/farewell_1.jpg",
      "/images/landing-gallery/farewell_2.jpg",
      "/images/landing-gallery/farewell_3.jpg",
      "/images/landing-gallery/farewell_4.jpg",
      "/images/landing-gallery/farewell_5.jpg",
      "/images/landing-gallery/event_1.jpg",
      "/images/landing-gallery/event_2.jpg",
      "/images/landing-gallery/event_3.jpg",
      "/images/landing-gallery/event_4.jpg",
      "/images/landing-gallery/event_5.jpg",
      "/images/landing-gallery/event_6.jpg",
      "/images/landing-gallery/event_7.jpg",
      "/images/landing-gallery/event_8.jpg",
      "/images/landing-gallery/event_9.jpg",
      "/images/landing-gallery/event_10.jpg",
    ];
    return Array.from({ length: 24 }, (_, i) => ({
      image: photos[i % photos.length],
      title: "",
    }));
  });

  useEffect(() => {
    const photos = [
      "/images/landing-gallery/farewell_1.jpg",
      "/images/landing-gallery/farewell_2.jpg",
      "/images/landing-gallery/farewell_3.jpg",
      "/images/landing-gallery/farewell_4.jpg",
      "/images/landing-gallery/farewell_5.jpg",
      "/images/landing-gallery/event_1.jpg",
      "/images/landing-gallery/event_2.jpg",
      "/images/landing-gallery/event_3.jpg",
      "/images/landing-gallery/event_4.jpg",
      "/images/landing-gallery/event_5.jpg",
      "/images/landing-gallery/event_6.jpg",
      "/images/landing-gallery/event_7.jpg",
      "/images/landing-gallery/event_8.jpg",
      "/images/landing-gallery/event_9.jpg",
      "/images/landing-gallery/event_10.jpg",
    ];
    const shuffled = [...photos].sort(() => Math.random() - 0.5);
    setGalleryItems(
      Array.from({ length: 24 }, (_, i) => ({
        image: shuffled[i % shuffled.length],
        title: "",
      }))
    );
  }, []);

  useEffect(() => {
    // 1. Entrance animations for Section 2 (Who are We?)
    const sec2Ctx = gsap.context(() => {
      gsap.fromTo(".sec2-text",
        { x: -60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sec2-container",
            start: "top bottom-=15%",
            toggleActions: "play none none reverse"
          }
        }
      );
      gsap.fromTo(".sec2-image",
        { x: 60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sec2-container",
            start: "top bottom-=15%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });

    // 2. Entrance animations for Section 3 (Meet the Team)
    const sec3Ctx = gsap.context(() => {
      gsap.fromTo(".sec3-text",
        { x: 60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sec3-container",
            start: "top bottom-=15%",
            toggleActions: "play none none reverse"
          }
        }
      );
      gsap.fromTo(".sec3-image",
        { x: -60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sec3-container",
            start: "top bottom-=15%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });

    // 3. Horizontal Scroll for Domains (Desktop only)
    const track = trackRef.current;
    const pin = pinRef.current;
    let horizontalScroll: gsap.core.Tween | null = null;

    if (track && pin && window.innerWidth >= 768) {
      horizontalScroll = gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          pin: true,
          scrub: 1,
          start: "top top",
          end: () => `+=${track.scrollWidth - window.innerWidth}`,
          invalidateOnRefresh: true,
        }
      });
    }

    // 4. Alternating Row Entrance Animations for Section 5 (Events)
    const eventsCtx = gsap.context(() => {
      const rows = gsap.utils.toArray(".event-row");
      rows.forEach((row: any) => {
        const img = row.querySelector(".event-img-wrap");
        const txt = row.querySelector(".event-txt-wrap");
        
        gsap.fromTo(img,
          { x: row.classList.contains("flex-row-reverse") ? 50 : -50, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top bottom-=10%",
              toggleActions: "play none none reverse"
            }
          }
        );

        gsap.fromTo(txt,
          { x: row.classList.contains("flex-row-reverse") ? -50 : 50, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top bottom-=10%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });
    });

    return () => {
      sec2Ctx.revert();
      sec3Ctx.revert();
      eventsCtx.revert();
      if (horizontalScroll) {
        horizontalScroll.scrollTrigger?.kill();
        horizontalScroll.kill();
      }
    };
  }, []);

  return (
    <div className="relative text-white min-h-screen w-full overflow-hidden bg-[#08070d] pb-24 font-sans">
      <FloatingTextBg />
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#7C3AED] rounded-full mix-blend-screen filter blur-[120px] opacity-20 pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-[#00FFDF] rounded-full mix-blend-screen filter blur-[150px] opacity-15 pointer-events-none"></div>

      {/* Hero Section */}
      <div className="relative w-full overflow-hidden bg-transparent" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <section className="relative flex flex-col lg:flex-row items-center justify-between min-h-[calc(100vh-80px)] px-6 lg:px-12 py-8 max-w-7xl mx-auto z-10 select-none gap-6 lg:gap-14">
          
          <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left justify-center w-full z-10">
            <h1 className="font-space-grotesk tracking-tight leading-[0.92] font-black text-white text-5xl sm:text-7xl lg:text-8xl xl:text-9xl uppercase select-none">
              <div className="text-[#00FFDF] neon-glow-cyan">Maths</div>
              <div>N Tech</div>
              <div>Club</div>
            </h1>
            
            {/* React Bits TextType typewriter integration */}
            <div className="mt-5 font-mono tracking-widest text-[#00FFDF] uppercase flex items-center justify-center lg:justify-start gap-1 text-2xl sm:text-3xl lg:text-4xl font-bold min-h-[36px]">
              <TextType 
                text={["BEYOND INFINITY", "MATHS N TECH CLUB"]}
                typingSpeed={60}
                deletingSpeed={40}
                pauseDuration={2500}
                showCursor={true}
                cursorCharacter="|"
                cursorClassName="animate-pulse text-[#00FFDF]"
              />
            </div>
          </div>

          <div className="flex-1 flex justify-center items-center w-full z-10 mt-4 lg:mt-0">
            <div className="relative max-w-[320px] sm:max-w-[380px] lg:max-w-[460px] w-full flex justify-center transform hover:scale-[1.03] transition-transform duration-500 aspect-[721/751]">
              <Image 
                width={460} 
                height={480} 
                src="/images/maths.svg" 
                alt="Maths N Tech Club Illustration" 
                className="w-full h-auto object-contain" 
                priority
              />
            </div>
          </div>

        </section>
      </div>

      <TextMarqueeBelt dir={1} dur={36} color="#00FFDF" opacity={0.06} />

      {/* Section 2: Who are We? */}
      <section className="relative max-w-7xl mx-auto px-6 py-10 md:py-16 z-10 sec2-container">
        <div className="glass-panel p-6 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-10 relative overflow-hidden">
          
          <div className="absolute -left-20 -bottom-20 w-80 h-80 opacity-20 pointer-events-none" style={{ animation: 'spin 20s linear infinite' }}>
            <Image 
              width={320} 
              height={320}
              src="/home/who are we shape.png"
              alt="Semi circular rings"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex-1 z-10 sec2-text">
            <div className="mb-4">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#00FFDF] uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/20">About The Club</span>
            </div>
            
            <ScrollReveal baseOpacity={0.05} baseRotation={2} blurStrength={6} textClassName="text-2xl sm:text-3xl lg:text-5xl font-extrabold mb-5 tracking-tight font-space-grotesk text-white">
              Who are We?
            </ScrollReveal>

            <ScrollReveal baseOpacity={0.1} baseRotation={0} blurStrength={4} textClassName="text-gray-300 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-6 max-w-2xl font-normal">
              We are the official knowledge club of National Institute of Technology, Durgapur. Established in 2004, the aim of our club is to create a platform that encourages one to stimulate their love and passion for mathematics in this world of technology. It is our goal to fabricate the perfect balance of Maths and Technology by hosting various events, webinars and workshops that inspire one to explore new fields and innovations.
            </ScrollReveal>

            <a 
              href="/about" 
              className="hidden lg:inline-flex items-center justify-center px-7 py-3.5 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-cyan bg-cyan-500/5 hover:bg-cyan-500/15"
            >
              Know More About Us
            </a>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center z-10 gap-6 sec2-image">
            <div className="relative w-full flex justify-center transform hover:scale-[1.03] transition-transform duration-500 max-w-[240px] sm:max-w-[280px] lg:max-w-[340px]">
              <Image 
                width={280} 
                height={280} 
                src="/home/question vector.png" 
                alt="Who are we illustration" 
                className="w-full h-auto object-contain" 
              />
            </div>
            
            <a 
              href="/about" 
              className="inline-flex lg:hidden items-center justify-center px-7 py-3.5 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-cyan bg-cyan-500/5 hover:bg-cyan-500/15"
            >
              Know More About Us
            </a>
          </div>

        </div>
      </section>

      <TextMarqueeBelt dir={-1} dur={42} color="#7C3AED" opacity={0.06} />

      {/* Section 3: Meet the Team */}
      <section className="relative max-w-7xl mx-auto px-6 py-10 md:py-16 z-10 sec3-container">
        <div className="glass-panel p-6 md:p-12 flex flex-col-reverse lg:flex-row items-center justify-between gap-10 relative overflow-hidden">
          
          <div className="flex-1 flex flex-col items-center justify-center z-10 gap-6 sec3-image">
            <div className="relative w-full flex justify-center transform hover:scale-[1.03] transition-transform duration-500 max-w-[260px] sm:max-w-[300px] lg:max-w-[380px]">
              <Image 
                width={380} 
                height={280}
                src="/home/team.png"
                alt="People with graph illustration"
                className="w-full h-auto object-contain"
              />
            </div>

            <a 
              href="/team" 
              className="inline-flex lg:hidden items-center justify-center px-7 py-3.5 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-purple bg-purple-500/5 hover:bg-purple-500/15 text-center"
            >
              Meet the people making it happen
            </a>
          </div>

          <div className="flex-1 text-right z-10 flex flex-col items-end sec3-text">
            <div className="mb-4">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#7C3AED] uppercase bg-purple-500/10 px-4 py-1.5 rounded-full border border-purple-500/20">The Family</span>
            </div>

            <ScrollReveal baseOpacity={0.05} baseRotation={-2} blurStrength={6} textClassName="text-2xl sm:text-3xl lg:text-5xl font-extrabold mb-5 tracking-tight font-space-grotesk text-white">
              Meet the people making it happen
            </ScrollReveal>

            <ScrollReveal baseOpacity={0.1} baseRotation={0} blurStrength={4} textClassName="text-gray-300 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-6 max-w-2xl ml-auto text-right font-normal">
              Be it the smallest achievements or the largest accomplishments, it requires the support and dedication of every member of the team. All our endeavours are nothing but a display of the united attempts of our zestful squad. Meet the MNTC family, the dynamic gang behind it all.
            </ScrollReveal>

            <a 
              href="/team" 
              className="hidden lg:inline-flex items-center justify-center px-7 py-3.5 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-purple bg-purple-500/5 hover:bg-purple-500/15"
            >
              Meet the people making it happen
            </a>
          </div>

        </div>
      </section>

      <TextMarqueeBelt dir={1} dur={30} color="#00FFDF" opacity={0.06} />

      {/* Section 4: Domains Showcase (Vertical layout on Mobile, Horizontal Pinned on Desktop) */}
      <div ref={pinRef} className="relative w-full overflow-hidden bg-[#07060b] border-y border-white/5">
        <div 
          ref={trackRef} 
          className="flex flex-col md:flex-row md:flex-nowrap h-auto md:h-screen items-center w-full md:w-[300vw] py-6 md:py-0"
        >
          
          {/* Pillar 1 */}
          <div className="w-full md:w-screen h-auto md:h-full flex flex-col justify-center items-center px-6 md:px-20 text-center lg:text-left lg:flex-row gap-6 lg:gap-10 select-none relative bg-[#07060b] py-12 md:py-0 border-b md:border-b-0 border-white/5">
            <div className="absolute inset-0 opacity-5 pointer-events-none flex justify-center items-center overflow-hidden">
              <span className="text-[35vw] md:text-[40vw] font-bold text-[#00FFDF] select-none">π</span>
            </div>
            <div className="flex-0 lg:flex-1 flex flex-col justify-center z-10 max-w-2xl">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#00FFDF] uppercase mb-2 lg:mb-3">PILLAR 01</span>
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black font-space-grotesk text-white mb-3 lg:mb-5 uppercase">Mathematics & logic</h2>
              <p className="text-gray-400 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-4 lg:mb-6">
                At our core, we explore the deep beauty of mathematics. From statistical modeling and game theory to complex quantitative ciphers and logical analysis, we cultivate the skills required to unlock numerical secrets.
              </p>
            </div>
            <div className="hidden lg:flex flex-1 justify-center items-center z-10 max-w-md">
              <div className="text-8xl font-black font-space-grotesk text-cyan-500/25 tracking-tighter select-none">MATHS</div>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="w-full md:w-screen h-auto md:h-full flex flex-col justify-center items-center px-6 md:px-20 text-center lg:text-left lg:flex-row gap-6 lg:gap-10 select-none relative bg-[#060409] py-12 md:py-0 border-b md:border-b-0 border-white/5">
            <div className="absolute inset-0 opacity-5 pointer-events-none flex justify-center items-center overflow-hidden">
              <span className="text-[35vw] md:text-[40vw] font-bold text-[#7C3AED] select-none">&lt;/&gt;</span>
            </div>
            <div className="flex-0 lg:flex-1 flex flex-col justify-center z-10 max-w-2xl">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#7C3AED] uppercase mb-2 lg:mb-3">PILLAR 02</span>
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black font-space-grotesk text-white mb-3 lg:mb-5 uppercase">Software & technology</h2>
              <p className="text-gray-400 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-4 lg:mb-6">
                We merge code with logic. By constructing digital tools, exploring data structures and algorithms, building modern web interfaces, and diving into cloud solutions, we pave the way for technical excellence.
              </p>
            </div>
            <div className="hidden lg:flex flex-1 justify-center items-center z-10 max-w-md">
              <div className="text-8xl font-black font-space-grotesk text-purple-500/20 tracking-tighter select-none">TECH</div>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="w-full md:w-screen h-auto md:h-full flex flex-col justify-center items-center px-6 md:px-20 text-center lg:text-left lg:flex-row gap-6 lg:gap-10 select-none relative bg-[#07060b] py-12 md:py-0">
            <div className="absolute inset-0 opacity-5 pointer-events-none flex justify-center items-center overflow-hidden">
              <span className="text-[30vw] md:text-[35vw] font-bold text-[#00FFDF] select-none">❖</span>
            </div>
            <div className="flex-0 lg:flex-1 flex flex-col justify-center z-10 max-w-2xl">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#00FFDF] uppercase mb-2 lg:mb-3">PILLAR 03</span>
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black font-space-grotesk text-white mb-3 lg:mb-5 uppercase">Design & Media</h2>
              <p className="text-gray-400 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-4 lg:mb-6">
                Creativity is our lens. We design vector assets, render motion graphics, compose visual identities, and compile stories to establish a compelling brand presence for our club in all verticals.
              </p>
            </div>
            <div className="hidden lg:flex flex-1 justify-center items-center z-10 max-w-md">
              <div className="text-8xl font-black font-space-grotesk text-cyan-500/25 tracking-tighter select-none">DESIGN</div>
            </div>
          </div>

        </div>
      </div>

      <TextMarqueeBelt dir={-1} dur={38} color="#7C3AED" opacity={0.06} />

      {/* Section 5: Alternating Major Events Showcase */}
      <section className="relative max-w-7xl mx-auto px-6 py-10 md:py-20 z-10 select-none">
        <div className="text-center mb-12 md:mb-16">
          <span className="text-lg sm:text-xl font-bold tracking-widest text-[#00FFDF] uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/20">OUR BRAND</span>
          <ScrollReveal baseOpacity={0.05} baseRotation={2} blurStrength={6} textClassName="text-2xl md:text-4xl lg:text-5xl font-black font-space-grotesk text-white mt-3 uppercase">
            Major Club Events
          </ScrollReveal>
        </div>

        <div className="flex flex-col gap-16 md:gap-24">
          
          {/* Event 1: Design & UI UX Workshop */}
          <div className="event-row flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex-1 flex justify-center items-center w-full event-img-wrap">
              <div className="relative group max-w-[360px] w-full transform hover:scale-[1.03] transition-transform duration-500 select-none">
                <div className="absolute -inset-1.5 bg-gradient-to-r from-[#00FFDF] to-[#7C3AED] rounded-2xl blur opacity-15 group-hover:opacity-40 transition duration-1000"></div>
                <Image 
                  width={360} 
                  height={480} 
                  src="/events/DESIGN-UIUX-WORKSHOP.jpeg" 
                  alt="Design and UI UX Workshop Poster" 
                  className="w-full h-auto object-contain rounded-2xl shadow-xl shadow-cyan-500/5 border border-white/5 relative z-10" 
                />
              </div>
            </div>
            <div className="flex-1 z-10 event-txt-wrap">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#00FFDF] uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/20">Workshop</span>
              <h3 className="text-2xl md:text-3xl lg:text-4xl font-extrabold font-space-grotesk text-white mt-3 mb-4 uppercase">Design and UI UX Workshop</h3>
              <p className="text-gray-300 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-6">
                Ever been fascinated by website designs or by the incredible posters Marvel and Netflix keep churning out? Design rules the world. You don't need to learn drawing and sketching in order to create extraordinary designs in today's world. We, at Maths N Tech Club, as always, are back with our very own Design and UI UX Workshop to save you all the effort. On completion of the workshop, you will be well acquainted with the basics and practical implementation of visual design and UI/UX.
              </p>
              <a 
                href="/events" 
                className="inline-flex items-center justify-center px-7 py-3 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-cyan bg-cyan-500/5 hover:bg-cyan-500/15"
              >
                Explore Details
              </a>
            </div>
          </div>

          {/* Event 2: COS */}
          <div className="event-row flex flex-col lg:flex-row-reverse items-center justify-between gap-10">
            <div className="flex-1 flex justify-center items-center w-full event-img-wrap">
              <div className="relative group max-w-[360px] w-full transform hover:scale-[1.03] transition-transform duration-500 select-none">
                <Image 
                  width={360} 
                  height={480} 
                  src="/events/COS.jpeg" 
                  alt="COS Event Poster" 
                  className="w-full h-auto object-contain rounded-2xl shadow-xl shadow-purple-500/5 border border-white/5" 
                />
              </div>
            </div>
            <div className="flex-1 z-10 event-txt-wrap lg:text-right">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#7C3AED] uppercase bg-purple-500/10 px-4 py-1.5 rounded-full border border-purple-500/20">Aarohan event</span>
              <h3 className="text-2xl md:text-3xl lg:text-4xl font-extrabold font-space-grotesk text-white mt-3 mb-4 uppercase">Call Out Sherlock</h3>
              <p className="text-gray-300 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-6">
                Will you be excited to hear that we are back again with an enthralling opportunity to unleash the hidden detective inside of you? Well, this Aarohan we have arranged for a wholesome breath-taking experience where you can employ your investigating skills gathered by binge-watching Sherlock and other detective series. It’s time to prepare yourself and nourish the mystery solver in you. All you need is to reveal the identity of the culprit convincingly after examining the given clues and evidence. CALL OUT SHERLOCK brings forth the amazing opportunity to probe the mystery case and deduce the solution to the puzzle from a logical interpretation of the clues. Amazing prizes await you!
              </p>
              <a 
                href="/events" 
                className="inline-flex items-center justify-center px-7 py-3 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-purple bg-purple-500/5 hover:bg-purple-500/15"
              >
                Explore Details
              </a>
            </div>
          </div>

          {/* Event 3: TT */}
          <div className="event-row flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex-1 flex justify-center items-center w-full event-img-wrap">
              <div className="relative group max-w-[360px] w-full transform hover:scale-[1.03] transition-transform duration-500 select-none">
                <Image 
                  width={360} 
                  height={480} 
                  src="/events/TT.jpeg" 
                  alt="TT Event Poster" 
                  className="w-full h-auto object-contain rounded-2xl shadow-xl shadow-cyan-500/5 border border-white/5" 
                />
              </div>
            </div>
            <div className="flex-1 z-10 event-txt-wrap">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#00FFDF] uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/20">Aarohan Event</span>
              <h3 className="text-2xl md:text-3xl lg:text-4xl font-extrabold font-space-grotesk text-white mt-3 mb-4 uppercase">Terrorist Takedown</h3>
              <p className="text-gray-300 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-6">
               Bored of the same old monotonous tasks and a keen desire to go out, reach into the unknown and find that treasure, but terrified of this virus? We feel you Master Snow. The Night’s Watch is definitely not where you belong. This Aarohan, Team Aavishkar presents before you the annual edition of the prolific treasure hunt, TERRORIST TAKEDOWN! Never let your guard down as you reach out to the east of Essos and to the west of Westeros to find the answers to the mysteries. But always keep in mind, one wrong step and you might as well fall into the Dragon's breath! So what are you waiting for? Bring out the gothic fanatic inside you as you unravel all these mysteries!
              </p>
              <a 
                href="/events" 
                className="inline-flex items-center justify-center px-7 py-3 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-cyan bg-cyan-500/5 hover:bg-cyan-500/15"
              >
                Explore Details
              </a>
            </div>
          </div>

          {/* Event 4: Stock market workshop */}
          <div className="event-row flex flex-col lg:flex-row-reverse items-center justify-between gap-10">
            <div className="flex-1 flex justify-center items-center w-full event-img-wrap">
              <div className="relative group max-w-[360px] w-full transform hover:scale-[1.03] transition-transform duration-500 select-none">
                <Image 
                  width={360} 
                  height={270} 
                  src="/events/STOCK MARKET.png" 
                  alt="Stock Market Workshop Poster" 
                  className="w-full h-auto object-contain rounded-2xl shadow-xl shadow-purple-500/5 border border-white/5" 
                />
              </div>
            </div>
            <div className="flex-1 z-10 event-txt-wrap lg:text-right">
              <span className="text-lg sm:text-xl font-bold tracking-widest text-[#7C3AED] uppercase bg-purple-500/10 px-4 py-1.5 rounded-full border border-purple-500/20">Workshop</span>
              <h3 className="text-2xl md:text-3xl lg:text-4xl font-extrabold font-space-grotesk text-white mt-3 mb-4 uppercase">Stock Market Workshop</h3>
              <p className="text-gray-300 text-2xl sm:text-[28px] md:text-[32px] leading-relaxed mb-6">
               Do you ever imagine yourself as a star investor ruling the markets of the Stock Exchange and reaping sumptuous? Isn’t it worth it to take a chance to be the one, to be the billionaires? Learning to live on less than you have, so you can have money back and money to invest. Let's master this trick to prevent us fall short of a few thousands to keep our month from cruising. Thus, Maths N Tech Club (MNTC) brings forth the Stock Market Workshop keeping in mind its high scale utility amongst the youngster. Gear up to nourish the preliminary roots of your investment journey and discover the basics of Stock Market and Trading. The workshop will walk you through the new learning vertical making the Stock Market concepts seem easy.  
              </p>
              <a 
                href="/events" 
                className="inline-flex items-center justify-center px-7 py-3 rounded-full text-lg sm:text-xl font-semibold tracking-wide text-white transition-all duration-300 hover:scale-105 cursor-target neon-border-purple bg-purple-500/5 hover:bg-purple-500/15"
              >
                Explore Details
              </a>
            </div>
          </div>

        </div>
      </section>

      <TextMarqueeBelt dir={1} dur={34} color="#00FFDF" opacity={0.06} />

      {/* Section 6: Club Gallery — Drift Wall */}
      <div className="relative w-full bg-[#08070d] py-10 select-none overflow-hidden max-w-7xl mx-auto px-4 sm:px-6">
        {/* Gallery Title Block */}
        <div className="text-center mb-8 relative z-10 px-6">
          <span className="text-lg sm:text-xl font-bold tracking-widest text-[#7C3AED] uppercase bg-purple-500/10 px-4 py-1.5 rounded-full border border-purple-500/20">
            MEMORIES
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-space-grotesk text-white mt-3 uppercase">
            Club Gallery
          </h2>
          <p className="text-gray-400 mt-2 text-2xl md:text-[28px] max-w-xl mx-auto font-sans">
            Real moments, real people.
          </p>
        </div>

        {/* Drift Wall Gallery Grid container */}
        <div className="relative w-full h-[480px] md:h-[580px] bg-[#0c0b11] border-y border-white/5 overflow-hidden z-10 rounded-2xl">
          <DriftWall
            items={galleryItems}
            columns={isMobile ? 5 : 8}
            tileWidth={isMobile ? 120 : 190}
            tileHeight={isMobile ? 80 : 126}
            gap={isMobile ? 10 : 16}
            radius={isMobile ? 8 : 12}
            tilt={isMobile ? 6 : 14}
            turn={isMobile ? -6 : -12}
            perspective={1200}
            depth={100}
            speed={28}
            direction="up"
            variance={0.35}
            parallax={0.5}
            lift={isMobile ? 28 : 56}
            fade={0.5}
            dim={0.6}
            overlayColor="#08070d"
          />
        </div>

        {/* Subtext info */}
        <div className="text-center mt-6 relative z-10 select-none">
          <span className="text-lg sm:text-xl tracking-[0.2em] font-mono text-gray-500 uppercase">
            ✦ Hover or move cursor to interact ✦
          </span>
        </div>
      </div>

      {/* Decorative Bottom Design */}
      <div className="relative w-full h-32 opacity-10 pointer-events-none mt-8 flex justify-end">
        <Image 
          width={400} 
          height={160} 
          src="/home/meet the people shape.png" 
          alt="Decorative bottom design" 
          className="h-full w-auto object-contain" 
        />
      </div>

    </div>
  );
}
