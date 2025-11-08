'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, animate } from 'framer-motion';

type CursorType = 'arrow' | 'ring' | 'dot' | 'blob' | 'trail';

interface CustomCursorProps {
  type?: CursorType;
  color?: string;
  arrowType?: 'default' | 'bold';
  glow?: boolean;
  shadow?: boolean;
  size?: number;
  borderWidth?: number;
  hoverScale?: number;
  trailing?: number;
  blur?: boolean;
  gradient?: string[];
  particles?: number;
  speed?: number;
}

export default function CustomCursor({
  type = 'arrow',
  color = 'white',
  arrowType = 'default',
  glow = false,
  shadow = false,
  size = 30,
  borderWidth = 2,
  hoverScale = 1.5,
  trailing = 0.1,
  blur = false,
  gradient = ['#00f', '#0ff'],
  particles = 10,
  speed = 0.12,
}: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<HTMLDivElement[]>([]);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const smoothY = useSpring(mouseY, { stiffness: 300, damping: 30 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);

    document.addEventListener('mousemove', moveCursor);
    document.querySelectorAll('a, button, [role="button"], input, textarea').forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    return () => {
      document.removeEventListener('mousemove', moveCursor);
      document.querySelectorAll('a, button, [role="button"], input, textarea').forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, [mouseX, mouseY]);

  // Trail particles
  useEffect(() => {
    if (type !== 'trail') return;
    const interval = setInterval(() => {
      if (trailRefs.current.length >= particles) {
        trailRefs.current[0].remove();
        trailRefs.current.shift();
      }
      const particle = document.createElement('div');
      particle.className = 'absolute pointer-events-none rounded-full';
      particle.style.left = `${mouseX.get()}px`;
      particle.style.top = `${mouseY.get()}px`;
      particle.style.transform = 'translate(-50%, -50%)';
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.background = `linear-gradient(45deg, ${gradient[0]}, ${gradient[1]})`;
      particle.style.opacity = '0.8';
      document.body.appendChild(particle);
      trailRefs.current.push(particle);

      animate(particle, { scale: 0, opacity: 0 }, { duration: 0.8, ease: 'easeOut' }).then(() => {
        particle.remove();
        trailRefs.current = trailRefs.current.filter(p => p !== particle);
      });
    }, 1000 * speed);

    return () => clearInterval(interval);
  }, [type, mouseX, mouseY, size, gradient, particles, speed]);

  const baseClasses = 'fixed pointer-events-none z-50 mix-blend-difference';

  const renderCursor = () => {
    switch (type) {
      case 'arrow':
        return (
          <motion.div
            ref={cursorRef}
            className={`${baseClasses} flex items-center justify-center`}
            style={{ x: smoothX, y: smoothY, translateX: '-50%', translateY: '-50%' }}
          >
            <svg
              width={arrowType === 'bold' ? 32 : 24}
              height={arrowType === 'bold' ? 32 : 24}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`${glow ? 'drop-shadow-[0_0_12px_rgba(255,255,255,0.8)]' : ''} ${shadow ? 'drop-shadow-2xl' : ''}`}
            >
              <path
                d="M3 3L21 21M3 3L13 3M3 3L3 13"
                stroke={color}
                strokeWidth={arrowType === 'bold' ? 4 : 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        );

      case 'ring':
        return (
          <motion.div
            ref={cursorRef}
            className={`${baseClasses} rounded-full border-2`}
            style={{
              x: smoothX,
              y: smoothY,
              translateX: '-50%',
              translateY: '-50%',
              width: size,
              height: size,
              borderColor: color,
              borderWidth,
              boxShadow: blur ? 'inset 0 0 20px rgba(255,255,255,0.3)' : 'none',
            }}
            animate={{ scale: isHovering ? hoverScale : 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        );

      case 'dot':
        return (
          <motion.div
            ref={cursorRef}
            className={`${baseClasses} rounded-full`}
            style={{
              x: smoothX,
              y: smoothY,
              translateX: '-50%',
              translateY: '-50%',
              width: size,
              height: size,
              backgroundColor: color,
              filter: blur ? 'blur(4px)' : 'none',
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
          />
        );

      case 'blob':
        return (
          <motion.div
            ref={cursorRef}
            className={`${baseClasses} rounded-full`}
            style={{
              x: smoothX,
              y: smoothY,
              translateX: '-50%',
              translateY: '-50%',
              width: size,
              height: size,
              backgroundColor: color,
              opacity: 0.8,
              filter: 'blur(20px)',
            }}
            animate={{
              scale: isHovering ? 1.4 : 1,
              borderRadius: isHovering ? '40%' : '50%',
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          />
        );

      case 'trail':
        return null; // Trail handled via particles above

      default:
        return null;
    }
  };

  return (
    <>
      <div className="fixed inset-0 pointer-events-none" style={{ cursor: 'none' }}>
        {renderCursor()}
      </div>
      {/* Hide default cursor */}
      <style jsx global>{`
        * { cursor: none !important; }
        a, button, [role="button"], input, textarea, select {
          cursor: none !important;
        }
      `}</style>
    </>
  );
}