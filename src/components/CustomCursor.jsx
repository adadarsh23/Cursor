import { useEffect, useRef, useState } from "react";
import "./CustomCursor.css";

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const cursor = cursorRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    const lerpFactor = 0.18;

    let animationFrameId;

    const move = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`; // Error here if dot is null
      dot.style.top = `${mouseY}px`;
      setVisible(true);
    };

    const animate = () => {
      ringX += (mouseX - ringX) * lerpFactor;
      ringY += (mouseY - ringY) * lerpFactor;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`; // Error here if ring is null
      animationFrameId = requestAnimationFrame(animate);
    };

    const onDown = () => {
      cursor.classList.add("cursor--click");
      setTimeout(() => cursor.classList.remove("cursor--click"), 400);
    };

    const hoverSelector = "a, button, input, textarea, select, [data-cursor-hover]";
    const addHover = () => cursor.classList.add("cursor--hover");
    const removeHover = () => cursor.classList.remove("cursor--hover");

    const interactive = document.querySelectorAll(hoverSelector);
    interactive.forEach((el) => {
      el.addEventListener("mouseenter", addHover);
      el.addEventListener("mouseleave", removeHover);
    });

    document.addEventListener("mousemove", move);
    document.addEventListener("mousedown", onDown);

    animate();

    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mousedown", onDown);
      interactive.forEach((el) => {
        el.removeEventListener("mouseenter", addHover);
        el.removeEventListener("mouseleave", removeHover);
      });
      cancelAnimationFrame(animationFrameId);
    };
  }, [visible]);

  useEffect(() => {
    const handleMove = () => setVisible(true);
    document.addEventListener("mousemove", handleMove, { once: true });
    return () => document.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <div ref={cursorRef} className="cursor">
      <div ref={ringRef} className="cursor__ring"></div>
      <div ref={dotRef} className="cursor__dot"></div>
    </div>
  );
}
