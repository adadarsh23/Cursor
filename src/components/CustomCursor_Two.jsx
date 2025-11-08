import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Enhanced CustomCursor component — ultra-smooth, styled, and production-optimized
 * - Fully animated arrow cursor with glow and shadow effects
 * - Responsive scaling for interactive elements
 * - Tailwind-like visual polish with dynamic motion effects
 * - High-performance RAF loop + minimal re-renders
 * - Optional trailing, color theme (black/white), and interactive feedback
 */

export default function CustomCursor_Two({
  color = "white",
  arrowType = "bold",
  size = 28,
  trailing = 0.1,
  interactiveScale = 1.4,
  glow = true,
  shadow = true,
  blendMode = "difference",
}) {
  const cursorRef = useRef(null);
  const rafRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });
  const renderRef = useRef({ x: 0, y: 0 });
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const isTouchOrCoarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouchOrCoarse) {
      setEnabled(false);
      return;
    }

    document.body.style.cursor = "none";

    const onMove = (e) => {
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? renderRef.current.x;
      const y = e.clientY ?? e.touches?.[0]?.clientY ?? renderRef.current.y;
      posRef.current.x = x;
      posRef.current.y = y;
      if (cursorRef.current) cursorRef.current.style.opacity = 1;
    };

    const onLeave = () => {
      if (cursorRef.current) cursorRef.current.style.opacity = 0;
    };

    const onOver = (e) => {
      if (e.target.closest("a, button, input, textarea, [role=button], [data-cursor-interact]")) {
        cursorRef.current?.setAttribute("data-interactive", "true");
      }
    };

    const onOut = (e) => {
      if (e.target.closest("a, button, input, textarea, [role=button], [data-cursor-interact]")) {
        cursorRef.current?.setAttribute("data-interactive", "false");
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mouseout", onOut, { passive: true });

    const animate = () => {
      const r = renderRef.current;
      const p = posRef.current;

      if (reduceMotion) {
        r.x = p.x;
        r.y = p.y;
      } else {
        r.x += (p.x - r.x) * trailing;
        r.y += (p.y - r.y) * trailing;
      }

      if (cursorRef.current) {
        const scale = cursorRef.current.dataset.interactive === "true" ? interactiveScale : 1;
        const offset = size / 2;
        cursorRef.current.style.transform = `translate3d(${r.x - offset}px, ${r.y - offset}px, 0) scale(${scale})`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseout", onOut);
      document.body.style.cursor = "";
    };
  }, [size, trailing, interactiveScale]);

  if (!enabled) return null;

  const strokeWidth = arrowType === "bold" ? 2.5 : 1.5;
  const strokeColor = color === "white" ? "#ffffff" : "#000000";
  const fillColor = color === "white" ? "#ffffff" : "#000000";
  const glowFilter = glow ? `drop-shadow(0 0 6px ${color === "white" ? "#fff" : "#000"})` : "none";
  const shadowFilter = shadow ? `drop-shadow(1px 1px 3px rgba(0,0,0,0.3))` : "none";

  return (
    <AnimatePresence>
      <motion.div
        ref={cursorRef}
        aria-hidden
        data-interactive={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: `${size}px`,
          height: `${size}px`,
          pointerEvents: "none",
          opacity: 0,
          zIndex: 99999,
          touchAction: "none",
          willChange: "transform, opacity",
          mixBlendMode: blendMode,
          filter: `${glowFilter} ${shadowFilter}`,
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          xmlns="http://www.w3.org/2000/svg"
          style={{
            display: "block",
            transform: "rotate(45deg)",
          }}
        >
          <polygon
            points={`${size * 0.1},${size * 0.1} ${size * 0.9},${size * 0.5} ${size * 0.55},${size * 0.9}`}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ filter: `${glowFilter} ${shadowFilter}` }}
          />
        </svg>
      </motion.div>
    </AnimatePresence>
  );
}
