import { useEffect, useRef, useState } from "react";

export default function EnhancedCustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trailRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPointer, setIsPointer] = useState(false);

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const trail = trailRef.current;

    if (!cursor || !dot || !ring || !trail) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let trailX = mouseX;
    let trailY = mouseY;
    
    const ringLerp = 0.15;
    const trailLerp = 0.08;
    let animationFrameId;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      if (dot) {
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
      }
      
      if (!isVisible) setIsVisible(true);

      // Check if hovering over interactive element
      const target = e.target;
      const isInteractive = target.closest('a, button, input, textarea, select, [role="button"], [data-cursor-hover]');
      setIsPointer(!!isInteractive);
    };

    const animate = () => {
      // Smooth ring follow
      ringX += (mouseX - ringX) * ringLerp;
      ringY += (mouseY - ringY) * ringLerp;
      
      if (ring) {
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
      }

      // Slower trail effect
      trailX += (mouseX - trailX) * trailLerp;
      trailY += (mouseY - trailY) * trailLerp;
      
      if (trail) {
        trail.style.left = `${trailX}px`;
        trail.style.top = `${trailY}px`;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseDown = () => {
      cursor.classList.add("cursor--click");
      setTimeout(() => cursor.classList.remove("cursor--click"), 400);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    animate();

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVisible]);

  return (
    <>
      <style>{`
        * {
          cursor: none !important;
        }

        body {
          margin: 0;
          padding: 0;
          min-height: 100vh;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .cursor-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          pointer-events: none;
          z-index: 9999;
          opacity: ${isVisible ? 1 : 0};
          transition: opacity 0.3s ease;
        }

        .cursor__trail {
          position: absolute;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(100, 100, 255, 0.1) 0%, transparent 70%);
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .cursor__ring {
          position: absolute;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid rgba(100, 150, 255, 0.5);
          transform: translate(-50%, -50%);
          transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          pointer-events: none;
        }

        .cursor__dot {
          position: absolute;
          width: 6px;
          height: 6px;
          background: linear-gradient(135deg, #6a5acd 0%, #4169e1 100%);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          box-shadow: 
            0 0 10px rgba(100, 150, 255, 0.8),
            0 0 20px rgba(100, 150, 255, 0.4);
          transition: all 0.15s ease;
          pointer-events: none;
        }

        .cursor--pointer .cursor__ring {
          width: 50px;
          height: 50px;
          border-color: rgba(255, 100, 150, 0.8);
          border-width: 3px;
        }

        .cursor--pointer .cursor__dot {
          width: 8px;
          height: 8px;
          background: linear-gradient(135deg, #ff6b9d 0%, #c06c84 100%);
          box-shadow: 
            0 0 15px rgba(255, 100, 150, 0.9),
            0 0 25px rgba(255, 100, 150, 0.5);
        }

        .cursor--click .cursor__ring {
          animation: clickPulse 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .cursor--click .cursor__dot {
          animation: dotPulse 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        @keyframes clickPulse {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.5);
            opacity: 0.5;
          }
          100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
        }

        @keyframes dotPulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.8);
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .cursor-container {
            display: none;
          }
          * {
            cursor: auto !important;
          }
        }

        /* Demo content styles */
        .demo-content {
          position: relative;
          z-index: 1;
          padding: 60px 40px;
          color: white;
          max-width: 1200px;
          margin: 0 auto;
        }

        .demo-title {
          font-size: 3.5rem;
          font-weight: 800;
          margin-bottom: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .demo-subtitle {
          font-size: 1.3rem;
          color: rgba(255, 255, 255, 0.7);
          margin-bottom: 50px;
          line-height: 1.6;
        }

        .interactive-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 25px;
          margin-top: 40px;
        }

        .card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 30px;
          transition: all 0.3s ease;
        }

        .card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(100, 150, 255, 0.3);
          transform: translateY(-5px);
        }

        .card h3 {
          font-size: 1.5rem;
          margin-bottom: 12px;
          color: #a8b2d1;
        }

        .card p {
          color: rgba(255, 255, 255, 0.6);
          line-height: 1.6;
        }

        .btn {
          display: inline-block;
          padding: 14px 32px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1rem;
          font-weight: 600;
          margin: 10px 10px 10px 0;
          transition: all 0.3s ease;
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
        }

        .input-demo {
          width: 100%;
          padding: 14px 20px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          color: white;
          font-size: 1rem;
          margin-top: 20px;
          transition: all 0.3s ease;
        }

        .input-demo:focus {
          outline: none;
          border-color: rgba(100, 150, 255, 0.5);
          background: rgba(255, 255, 255, 0.08);
        }

        .input-demo::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        a {
          color: #64b5f6;
          text-decoration: none;
          transition: color 0.3s ease;
        }

        a:hover {
          color: #90caf9;
        }
      `}</style>

      <div 
        ref={cursorRef} 
        className={`cursor-container ${isPointer ? 'cursor--pointer' : ''}`}
      >
        <div ref={trailRef} className="cursor__trail"></div>
        <div ref={ringRef} className="cursor__ring"></div>
        <div ref={dotRef} className="cursor__dot"></div>
      </div>

      <div className="demo-content">
        <h1 className="demo-title">Enhanced Custom Cursor</h1>
        <p className="demo-subtitle">
          Move your mouse around to see the smooth, responsive cursor effects. 
          Hover over interactive elements to see the cursor transform!
        </p>

        <div>
          <button className="btn">Click Me</button>
          <button className="btn">Hover Effect</button>
          <button className="btn">Interactive</button>
        </div>

        <input 
          type="text" 
          className="input-demo" 
          placeholder="Type something here..."
        />

        <div className="interactive-grid">
          <div className="card">
            <h3>Smooth Animation</h3>
            <p>Multi-layered cursor with trail effect for depth and visual interest.</p>
          </div>
          <div className="card">
            <h3>Interactive States</h3>
            <p>Dynamic color changes when hovering over clickable elements.</p>
          </div>
          <div className="card">
            <h3>Performance</h3>
            <p>Optimized with RAF and efficient DOM manipulation for 60fps.</p>
          </div>
          <div className="card">
            <h3>Responsive</h3>
            <p>Automatically disabled on touch devices for better UX.</p>
          </div>
        </div>

        <div style={{ marginTop: '40px', fontSize: '0.95rem', color: 'rgba(255,255,255,0.5)' }}>
          <p>Try clicking, hovering over <a href="#test">links</a>, buttons, and inputs to see all the effects!</p>
        </div>
      </div>
    </>
  );
}