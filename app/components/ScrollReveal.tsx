"use client";

import React, { useEffect, useRef, useMemo, ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../hooks/useMediaQuery';

import './ScrollReveal.css';

gsap.registerPlugin(ScrollTrigger);

type RevealTag = 'h1' | 'h2' | 'h3' | 'p' | 'div';

interface ScrollRevealProps {
  children: ReactNode;
  /** Element to render. Use 'p' for body copy so it isn't announced as a heading. */
  as?: RevealTag;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  enableBlur?: boolean;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  containerClassName?: string;
  textClassName?: string;
  rotationEnd?: string;
  wordAnimationEnd?: string;
}

/** Text should never start fully invisible: keeps it readable before/without scrolling. */
const MIN_OPACITY = 0.25;

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  as: Tag = 'h2',
  scrollContainerRef,
  enableBlur = true,
  baseOpacity = 0.25,
  baseRotation = 3,
  blurStrength = 4,
  containerClassName = '',
  textClassName = '',
  rotationEnd = 'bottom bottom',
  wordAnimationEnd = 'bottom bottom'
}) => {
  const containerRef = useRef<HTMLElement>(null);

  const splitText = useMemo(() => {
    if (typeof children !== 'string') return children;
    return children.split(/(\s+)/).map((word, index) => {
      if (word.match(/^\s+$/)) return word;
      return (
        <span className="word" key={index}>
          {word}
        </span>
      );
    });
  }, [children]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const scroller = scrollContainerRef && scrollContainerRef.current ? scrollContainerRef.current : window;
    const startOpacity = Math.max(MIN_OPACITY, baseOpacity);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { transformOrigin: '0% 50%', rotate: baseRotation, opacity: 0 },
        {
          ease: 'power2.out',
          rotate: 0,
          opacity: 1,
          scrollTrigger: {
            trigger: el,
            scroller,
            start: 'top bottom',
            end: rotationEnd,
            scrub: 1
          }
        }
      );

      const wordElements = el.querySelectorAll('.word');
      if (wordElements.length === 0) return;

      gsap.fromTo(
        wordElements,
        { opacity: startOpacity, willChange: 'opacity' },
        {
          ease: 'none',
          opacity: 1,
          stagger: 0.05,
          scrollTrigger: {
            trigger: el,
            scroller,
            start: 'top bottom-=10%',
            end: wordAnimationEnd,
            scrub: 1
          }
        }
      );

      if (enableBlur) {
        gsap.fromTo(
          wordElements,
          { filter: `blur(${blurStrength}px)` },
          {
            ease: 'none',
            filter: 'blur(0px)',
            stagger: 0.05,
            scrollTrigger: {
              trigger: el,
              scroller,
              start: 'top bottom-=10%',
              end: wordAnimationEnd,
              scrub: 1
            }
          }
        );
      }
    }, el);

    return () => {
      ctx.revert();
    };
  }, [scrollContainerRef, enableBlur, baseRotation, baseOpacity, rotationEnd, wordAnimationEnd, blurStrength]);

  return React.createElement(
    Tag,
    { ref: containerRef, className: `scroll-reveal ${containerClassName}`.trim() },
    <span className={`scroll-reveal-text ${textClassName}`.trim()}>{splitText}</span>
  );
};

export default ScrollReveal;
