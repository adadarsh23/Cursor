import { useEffect, useRef, useState } from "react";

export default function ArrowCustomCursor() {
  const cursorRef = useRef(null);
  const arrowRef = useRef(null);
  const glowRef = useRef(null);
  const particlesRef = useRef([]);
  const [isVisible, setIsVisible] = useState(false);
  const [cursorState, setCursorState] = useState('default'); // default, pointer, text
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    const cursor = cursorRef.current;
    const arrow = arrowRef.current;
    const glow = glowRef.current;

    if (!cursor || !arrow || !glow) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;
    let prevX = mouseX;
    let prevY = mouseY;
    let currentRotation = 0;
    let targetRotation = 0;
    
    const lerp = 0.18;
    const rotationLerp = 0.12;
    let animationFrameId;
    let particles = [];

    const createParticle = (x, y) => {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 1,
        size: Math.random() * 3 + 2,
        hue: 220 + Math.random() * 40
      };
    };

    const handleMouseMove = (e) => {
      prevX = mouseX;
      prevY = mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Calculate movement direction for rotation
      const dx = mouseX - prevX;
      const dy = mouseY - prevY;
      const speed = Math.sqrt(dx * dx + dy * dy);

      if (speed > 1) {
        targetRotation = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        
        // Normalize angle to prevent 360° jumps
        const diff = targetRotation - currentRotation;
        if (diff > 180) targetRotation -= 360;
        if (diff < -180) targetRotation += 360;
      }

      // Create particles on fast movement
      if (speed > 5 && particles.length < 20) {
        particles.push(createParticle(currentX, currentY));
      }
      
      if (!isVisible) setIsVisible(true);

      // Detect interactive elements
      const target = e.target;
      const isClickable = target.closest('a, button, [role="button"], [data-cursor-hover]');
      const isText = target.closest('input, textarea, [contenteditable="true"]');
      
      if (isText) {
        setCursorState('text');
      } else if (isClickable) {
        setCursorState('pointer');
      } else {
        setCursorState('default');
      }
    };

    const animate = () => {
      // Smooth cursor follow
      currentX += (mouseX - currentX) * lerp;
      currentY += (mouseY - currentY) * lerp;
      
      // Smooth rotation
      currentRotation += (targetRotation - currentRotation) * rotationLerp;
      setRotation(currentRotation);

      if (arrow) {
        arrow.style.left = `${currentX}px`;
        arrow.style.top = `${currentY}px`;
        arrow.style.transform = `translate(-50%, -50%) rotate(${currentRotation}deg)`;
      }

      if (glow) {
        glow.style.left = `${currentX}px`;
        glow.style.top = `${currentY}px`;
      }

      // Update particles
      particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        p.vy += 0.1; // gravity
        return p.life > 0;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseDown = () => {
      cursor.classList.add("cursor--click");
      // Create burst of particles
      for (let i = 0; i < 8; i++) {
        particles.push({
          ...createParticle(currentX, currentY),
          vx: Math.cos(i * Math.PI / 4) * 4,
          vy: Math.sin(i * Math.PI / 4) * 4
        });
      }
      setTimeout(() => cursor.classList.remove("cursor--click"), 300);
    };

    const handleMouseUp = () => {
      cursor.classList.remove("cursor--click");
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    animate();

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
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
          background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1e 100%);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow-x: hidden;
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

        .cursor__glow {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(100, 150, 255, 0.15) 0%, transparent 70%);
          transform: translate(-50%, -50%);
          pointer-events: none;
          filter: blur(15px);
          transition: all 0.3s ease;
        }

        .cursor__arrow {
          position: absolute;
          width: 24px;
          height: 24px;
          pointer-events: none;
          transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          filter: drop-shadow(0 0 8px rgba(100, 150, 255, 0.6));
        }

        .cursor__arrow svg {
          width: 100%;
          height: 100%;
        }

        /* State variations */
        .cursor--pointer .cursor__arrow {
          width: 32px;
          height: 32px;
          filter: drop-shadow(0 0 12px rgba(255, 100, 150, 0.8));
        }

        .cursor--pointer .cursor__glow {
          background: radial-gradient(circle, rgba(255, 100, 150, 0.2) 0%, transparent 70%);
        }

        .cursor--text .cursor__arrow {
          width: 2px;
          height: 24px;
          filter: drop-shadow(0 0 8px rgba(100, 255, 150, 0.8));
        }

        .cursor--text .cursor__glow {
          background: radial-gradient(circle, rgba(100, 255, 150, 0.15) 0%, transparent 70%);
        }

        .cursor--click .cursor__arrow {
          animation: clickScale 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        @keyframes clickScale {
          0%, 100% {
            transform: translate(-50%, -50%) rotate(${rotation}deg) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) rotate(${rotation}deg) scale(1.3);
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
          padding: 80px 40px;
          color: white;
          max-width: 1200px;
          margin: 0 auto;
        }

        .hero {
          text-align: center;
          margin-bottom: 80px;
        }

        .demo-title {
          font-size: 4.5rem;
          font-weight: 900;
          margin-bottom: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -2px;
          line-height: 1.1;
        }

        .demo-subtitle {
          font-size: 1.4rem;
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 40px;
          line-height: 1.6;
          max-width: 700px;
          margin-left: auto;
          margin-right: auto;
        }

        .feature-badge {
          display: inline-block;
          padding: 8px 20px;
          background: rgba(100, 150, 255, 0.1);
          border: 1px solid rgba(100, 150, 255, 0.3);
          border-radius: 50px;
          font-size: 0.9rem;
          color: #64b5f6;
          margin: 5px;
          transition: all 0.3s ease;
        }

        .feature-badge:hover {
          background: rgba(100, 150, 255, 0.2);
          transform: translateY(-2px);
        }

        .interactive-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
          margin: 60px 0;
        }

        .card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 35px;
          transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(100, 150, 255, 0.5), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .card:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(100, 150, 255, 0.3);
          transform: translateY(-8px);
        }

        .card:hover::before {
          opacity: 1;
        }

        .card-icon {
          font-size: 2.5rem;
          margin-bottom: 15px;
        }

        .card h3 {
          font-size: 1.6rem;
          margin-bottom: 15px;
          color: #e0e6ed;
          font-weight: 700;
        }

        .card p {
          color: rgba(255, 255, 255, 0.5);
          line-height: 1.7;
          font-size: 1rem;
        }

        .btn-group {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          justify-content: center;
          margin: 40px 0;
        }

        .btn {
          display: inline-block;
          padding: 16px 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1.05rem;
          font-weight: 600;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
        }

        .btn-secondary {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          box-shadow: 0 4px 15px rgba(240, 147, 251, 0.3);
        }

        .btn-secondary:hover {
          box-shadow: 0 8px 25px rgba(240, 147, 251, 0.5);
        }

        .input-demo {
          width: 100%;
          padding: 16px 24px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: white;
          font-size: 1rem;
          margin-top: 20px;
          transition: all 0.3s ease;
        }

        .input-demo:focus {
          outline: none;
          border-color: rgba(100, 150, 255, 0.5);
          background: rgba(255, 255, 255, 0.06);
          box-shadow: 0 0 20px rgba(100, 150, 255, 0.2);
        }

        .input-demo::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }

        .link-demo {
          color: #64b5f6;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
          position: relative;
        }

        .link-demo::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 2px;
          background: #64b5f6;
          transition: width 0.3s ease;
        }

        .link-demo:hover::after {
          width: 100%;
        }

        .footer {
          margin-top: 80px;
          padding-top: 40px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          text-align: center;
          font-size: 0.95rem;
          color: rgba(255, 255, 255, 0.4);
        }

        @media (max-width: 768px) {
          .demo-title {
            font-size: 3rem;
          }
          .demo-subtitle {
            font-size: 1.1rem;
          }
        }
      `}</style>

      <div 
        ref={cursorRef} 
        className={`cursor-container cursor--${cursorState}`}
      >
        <div ref={glowRef} className="cursor__glow"></div>
        <div ref={arrowRef} className="cursor__arrow">
          {cursorState === 'text' ? (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="11" y="0" width="2" height="24" fill="url(#textGradient)"/>
              <rect x="8" y="2" width="8" height="2" fill="url(#textGradient)"/>
              <rect x="8" y="20" width="8" height="2" fill="url(#textGradient)"/>
              <defs>
                <linearGradient id="textGradient" x1="0" y1="0" x2="0" y2="24">
                  <stop offset="0%" stopColor="#64ffb4"/>
                  <stop offset="100%" stopColor="#64b5f6"/>
                </linearGradient>
              </defs>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 3L19 12L12 14L9 21L5 3Z" fill="url(#arrowGradient)" stroke="url(#arrowStroke)" strokeWidth="1.5" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="arrowGradient" x1="5" y1="3" x2="19" y2="21">
                  <stop offset="0%" stopColor={cursorState === 'pointer' ? '#ff6b9d' : '#667eea'}/>
                  <stop offset="100%" stopColor={cursorState === 'pointer' ? '#c06c84' : '#764ba2'}/>
                </linearGradient>
                <linearGradient id="arrowStroke" x1="5" y1="3" x2="19" y2="21">
                  <stop offset="0%" stopColor={cursorState === 'pointer' ? '#ff8fab' : '#7a8eea'}/>
                  <stop offset="100%" stopColor={cursorState === 'pointer' ? '#d08a9a' : '#8a6bb2'}/>
                </linearGradient>
              </defs>
            </svg>
          )}
        </div>
      </div>

      <div className="demo-content">
        <div className="hero">
          <h1 className="demo-title">Arrow Cursor Experience</h1>
          <p className="demo-subtitle">
            A dynamic arrow cursor that rotates with your movement, transforms on interactive elements,
            and creates particle effects. Move fast to see the magic! ✨
          </p>
          <div>
            <span className="feature-badge">🎯 Directional Tracking</span>
            <span className="feature-badge">🎨 Dynamic States</span>
            <span className="feature-badge">⚡ Particle Effects</span>
            <span className="feature-badge">🔄 Smooth Rotation</span>
          </div>
        </div>

        <div className="btn-group">
          <button className="btn">Primary Action</button>
          <button className="btn btn-secondary">Secondary Action</button>
          <button className="btn">Try Clicking Me</button>
        </div>

        <input 
          type="text" 
          className="input-demo" 
          placeholder="Watch the cursor transform into a text selector..."
        />

        <div className="interactive-grid">
          <div className="card">
            <div className="card-icon">🎯</div>
            <h3>Smart Detection</h3>
            <p>Automatically detects and responds to buttons, links, and text inputs with unique visual states.</p>
          </div>
          <div className="card">
            <div className="card-icon">🌀</div>
            <h3>Physics-Based</h3>
            <p>Smooth rotation follows your movement direction with realistic easing and momentum.</p>
          </div>
          <div className="card">
            <div className="card-icon">✨</div>
            <h3>Particle System</h3>
            <p>Creates beautiful particle trails on fast movements and click interactions.</p>
          </div>
          <div className="card">
            <div className="card-icon">🎨</div>
            <h3>Gradient Design</h3>
            <p>Modern gradient colors that change based on cursor state for visual feedback.</p>
          </div>
          <div className="card">
            <div className="card-icon">⚡</div>
            <h3>High Performance</h3>
            <p>Optimized with RAF and efficient calculations for smooth 60fps animation.</p>
          </div>
          <div className="card">
            <div className="card-icon">📱</div>
            <h3>Device Aware</h3>
            <p>Automatically disabled on touch devices for optimal user experience.</p>
          </div>
        </div>

        <div className="footer">
          <p>
            Hover over <a href="#demo" className="link-demo">links</a>, click buttons, 
            and type in inputs to experience all cursor states. 
            Move your mouse quickly to create particle trails! 🚀
          </p>
        </div>
      </div>
    </>
  );
}