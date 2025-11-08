import React, { useEffect, useRef, useState } from "react";

/**
 * Production-ready CustomCursor1 React component (for Vite + React projects)
 * - Black & White arrow types
 * - Smooth trailing with requestAnimationFrame
 * - Respects prefers-reduced-motion and touch/coarse pointer devices
 * - Lightweight and optimized (minimal rerenders, single RAF loop)
 *
 * Props
 *  - color: "black" | "white" (default: "black")
 *  - arrowType: "thin" | "bold" (default: "thin")
 *  - size: number (px) overall arrow size; default 28
 *  - trailing: number (0..1) trailing amount; default 0.15 (higher = more lag)
 *  - interactiveScale: number scale when hovering interactive elements; default 1.35
 */

export default function CustomCursor_One({
  color = "black",
  arrowType = "thin",
  size = 28,
  trailing = 0.15,
  interactiveScale = 1.35,
}) {
  const cursorRef = useRef(null);
  const rafRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 }); // raw pointer
  const renderRef = useRef({ x: 0, y: 0 }); // smoothed pointer
  const visibleRef = useRef(false);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    // Disable on touch or coarse pointer devices
    const isTouchOrCoarse = window.matchMedia
      ? (window.matchMedia("(hover: none)").matches || window.matchMedia("(pointer: coarse)").matches)
      : false;

    // Respect prefers-reduced-motion
    const reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

    if (isTouchOrCoarse) {
      setEnabled(false);
      return;
    }

    if (!cursorRef.current) return;

    // Hide the native cursor while our custom cursor is active
    const prevBodyCursor = document.body.style.cursor;
    document.body.style.cursor = "none";

    // Quick helpers
    const onMove = (e) => {
      const x = e.clientX ?? (e.touches && e.touches[0] && e.touches[0].clientX) ?? renderRef.current.x;
      const y = e.clientY ?? (e.touches && e.touches[0] && e.touches[0].clientY) ?? renderRef.current.y;
      posRef.current.x = x;
      posRef.current.y = y;
      visibleRef.current = true;
      // show immediately on first move
      if (cursorRef.current) cursorRef.current.style.opacity = 1;
    };

    const onLeaveWindow = () => {
      visibleRef.current = false;
      if (cursorRef.current) cursorRef.current.style.opacity = 0;
    };

    const interactiveSelector = "a, button, input, textarea, [role=button], [data-cursor-interact]";

    const onOver = (e) => {
      const el = e.target;
      if (!el) return;
      if (el.closest && el.closest(interactiveSelector)) {
        cursorRef.current && (cursorRef.current.dataset.interactive = "true");
      }
    };

    const onOut = (e) => {
      const el = e.target;
      if (!el) return;
      if (el.closest && el.closest(interactiveSelector)) {
        cursorRef.current && (cursorRef.current.dataset.interactive = "false");
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchstart", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeaveWindow, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mouseout", onOut, { passive: true });

    // RAF loop for smooth rendering
    const step = () => {
      const r = renderRef.current;
      const p = posRef.current;

      // if prefers-reduced-motion, skip smoothing (instant follow)
      const reduceMotion = reduce;

      if (reduceMotion) {
        r.x = p.x;
        r.y = p.y;
      } else {
        r.x += (p.x - r.x) * trailing;
        r.y += (p.y - r.y) * trailing;
      }

      if (cursorRef.current) {
        const sizeOffset = size / 2;
        cursorRef.current.style.transform = `translate3d(${r.x - sizeOffset}px, ${r.y - sizeOffset}px, 0) scale(${cursorRef.current.dataset.interactive === "true" ? interactiveScale : 1})`;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      // cleanup
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchstart", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseleave", onLeaveWindow);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseout", onOut);
      document.body.style.cursor = prevBodyCursor;
    };
  }, [size, trailing, interactiveScale]);

  // If disabled (touch device), render nothing
  if (!enabled) return null;

  // SVG arrow paths — simple right-pointing arrow that we rotate to look like a cursor
  const strokeWidth = arrowType === "bold" ? 2.6 : 1.6;
  const strokeColor = color === "white" ? "#FFFFFF" : "#000000";
  const fillColor = color === "white" ? "#FFFFFF" : "#000000";

  // Accessibility: make the cursor aria-hidden
  return (
    <div
      ref={cursorRef}
      aria-hidden
      data-interactive={false}
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: "none",
        transform: "translate3d(-9999px,-9999px,0)",
        transition: "opacity 160ms ease, transform 160ms cubic-bezier(.2,.9,.2,1)",
        opacity: 0,
        zIndex: 2147483647, // keep on top
        touchAction: "none",
        willChange: "transform, opacity",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ display: "block", transform: `rotate(45deg) translateY(-2%)` }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* A triangular arrow cursor */}
        <polygon
          points={`${size * 0.1},${size * 0.1} ${size * 0.9},${size * 0.5} ${size * 0.6},${size * 0.9}`}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={color === "white" ? 0.95 : 1}
        />
      </svg>
    </div>
  );
}
