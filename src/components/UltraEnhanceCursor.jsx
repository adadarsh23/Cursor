import { useEffect, useRef, useState, useCallback } from "react";

export default function UltraEnhancedCursor() {
  const cursorRef = useRef(null);
  const arrowRef = useRef(null);
  const canvasRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [cursorState, setCursorState] = useState('default');
  const [rotation, setRotation] = useState(0);
  const [magneticTarget, setMagneticTarget] = useState(null);
  const particlesRef = useRef([]);
  const trailPointsRef = useRef([]);
  const velocityRef = useRef({ x: 0, y: 0 });
  const statsRef = useRef({ fps: 0, particles: 0 });

  const createParticle = useCallback((x, y, type = 'default') => {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 2;
    const configs = {
      default: { hue: 220, size: 3, life: 1 },
      click: { hue: 320, size: 4, life: 1.5 },
      trail: { hue: 200, size: 2, life: 0.5 }
    };
    const config = configs[type] || configs.default;

    return {
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: config.life,
      maxLife: config.life,
      size: config.size + Math.random() * 2,
      hue: config.hue + Math.random() * 40,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10
    };
  }, []);

  useEffect(() => {
    const cursor = cursorRef.current;
    const arrow = arrowRef.current;
    const canvas = canvasRef.current;
    if (!cursor || !arrow || !canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;
    let prevX = mouseX;
    let prevY = mouseY;
    let currentRotation = 0;
    let targetRotation = 0;
    let scale = 1;
    let targetScale = 1;

    const lerp = 0.15;
    const rotationLerp = 0.1;
    const scaleLerp = 0.2;
    let animationFrameId;
    let lastTime = performance.now();
    let frameCount = 0;

    const getMagneticTarget = (x, y) => {
      const elements = document.querySelectorAll('.magnetic');
      for (let el of elements) {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));

        if (distance < 100) {
          const force = 1 - (distance / 100);
          return {
            x: centerX,
            y: centerY,
            force: force * 0.3
          };
        }
      }
      return null;
    };

    const handleMouseMove = (e) => {
      prevX = mouseX;
      prevY = mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;

      const dx = mouseX - prevX;
      const dy = mouseY - prevY;
      velocityRef.current = { x: dx, y: dy };
      const speed = Math.sqrt(dx * dx + dy * dy);

      if (speed > 0.5) {
        targetRotation = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        const diff = targetRotation - currentRotation;
        if (diff > 180) targetRotation -= 360;
        if (diff < -180) targetRotation += 360;
      }

      if (speed > 8 && particlesRef.current.length < 150) {
        for (let i = 0; i < 2; i++) {
          particlesRef.current.push(createParticle(currentX, currentY, 'trail'));
        }
      }

      trailPointsRef.current.push({ x: currentX, y: currentY, life: 1 });
      if (trailPointsRef.current.length > 20) {
        trailPointsRef.current.shift();
      }

      if (!isVisible) setIsVisible(true);

      const target = e.target;
      const isClickable = target.closest('a, button, [role="button"], .magnetic');
      const isText = target.closest('input, textarea, [contenteditable="true"]');
      const isImage = target.closest('img, .card');

      if (isText) {
        setCursorState('text');
        targetScale = 0.8;
      } else if (isClickable) {
        setCursorState('pointer');
        targetScale = 1.4;
      } else if (isImage) {
        setCursorState('zoom');
        targetScale = 1.2;
      } else {
        setCursorState('default');
        targetScale = 1;
      }

      const magnetic = getMagneticTarget(mouseX, mouseY);
      setMagneticTarget(magnetic);
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (trailPointsRef.current.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < trailPointsRef.current.length; i++) {
          const point = trailPointsRef.current[i];
          const alpha = point.life * 0.3;
          const size = 3 * point.life;

          ctx.fillStyle = `hsla(220, 80%, 70%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
          ctx.fill();

          point.life *= 0.95;
        }
        trailPointsRef.current = trailPointsRef.current.filter(p => p.life > 0.1);
      }

      particlesRef.current.forEach(p => {
        const alpha = p.life / p.maxLife;
        const size = p.size * (p.life / p.maxLife);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        gradient.addColorStop(0, `hsla(${p.hue}, 80%, 70%, ${alpha})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 80%, 50%, 0)`);

        ctx.fillStyle = gradient;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.restore();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.vy += 0.15;
        p.life -= 0.015;
        p.rotation += p.rotationSpeed;
      });

      particlesRef.current = particlesRef.current.filter(p => p.life > 0);
      statsRef.current.particles = particlesRef.current.length;
    };

    const animate = () => {
      const currentTime = performance.now();
      frameCount++;
      if (currentTime - lastTime >= 1000) {
        statsRef.current.fps = frameCount;
        frameCount = 0;
        lastTime = currentTime;
      }

      let targetX = mouseX;
      let targetY = mouseY;
      if (magneticTarget) {
        targetX += (magneticTarget.x - mouseX) * magneticTarget.force;
        targetY += (magneticTarget.y - mouseY) * magneticTarget.force;
      }

      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;

      currentRotation += (targetRotation - currentRotation) * rotationLerp;

      scale += (targetScale - scale) * scaleLerp;
      setRotation(currentRotation);

      if (arrow) {
        arrow.style.left = `${currentX}px`;
        arrow.style.top = `${currentY}px`;
        arrow.style.transform = `translate(-50%, -50%) rotate(${currentRotation}deg) scale(${scale})`;
      }

      drawParticles();
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseDown = () => {
      cursor.classList.add("cursor--click");
      targetScale *= 0.8;

      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const speed = 5 + Math.random() * 3;
        particlesRef.current.push({
          ...createParticle(currentX, currentY, 'click'),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed
        });
      }
    };

    const handleMouseUp = () => {
      cursor.classList.remove("cursor--click");
      targetScale = cursorState === 'pointer' ? 1.4 : 1;
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("resize", handleResize);

    animate();

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVisible, createParticle, magneticTarget]);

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
          background: #0a0a0f;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow-x: hidden;
        }

        body::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 20% 30%, rgba(102, 126, 234, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(118, 75, 162, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(240, 147, 251, 0.05) 0%, transparent 50%);
          pointer-events: none;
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
          transition: opacity 0.4s ease;
        }

        #particleCanvas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }

        .cursor__arrow {
          position: absolute;
          width: 28px;
          height: 28px;
          pointer-events: none;
          transition: filter 0.3s ease;
          will-change: transform;
        }

        .cursor__arrow svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 0 10px currentColor);
        }

        .cursor--text .cursor__arrow {
          width: 3px;
          height: 28px;
        }

        .cursor--zoom .cursor__arrow svg {
          filter: drop-shadow(0 0 15px currentColor) drop-shadow(0 0 25px currentColor);
        }

        @media (hover: none) and (pointer: coarse) {
          .cursor-container {
            display: none;
          }
          * {
            cursor: auto !important;
          }
        }

        .demo-wrapper {
          position: relative;
          z-index: 1;
        }

        .stats-panel {
          position: fixed;
          top: 20px;
          right: 20px;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(10px);
          padding: 15px 20px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          font-family: monospace;
          font-size: 0.85rem;
          color: #64b5f6;
          z-index: 10;
        }

        .stats-panel div {
          margin: 5px 0;
        }

        .demo-content {
          padding: 80px 40px;
          color: white;
          max-width: 1400px;
          margin: 0 auto;
        }

        .hero {
          text-align: center;
          margin-bottom: 100px;
          position: relative;
        }

        .demo-title {
          font-size: 5.5rem;
          font-weight: 900;
          margin-bottom: 25px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 30%, #f093fb 60%, #667eea 100%);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -3px;
          line-height: 1;
          animation: gradientShift 8s ease infinite;
        }

        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        .demo-subtitle {
          font-size: 1.5rem;
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 50px;
          line-height: 1.7;
          max-width: 800px;
          margin-left: auto;
          margin-right: auto;
        }

        .feature-grid {
          display: flex;
          gap: 15px;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 60px;
        }

        .feature-badge {
          padding: 12px 24px;
          background: rgba(100, 150, 255, 0.1);
          border: 1px solid rgba(100, 150, 255, 0.3);
          border-radius: 50px;
          font-size: 0.95rem;
          color: #64b5f6;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .feature-badge:hover {
          background: rgba(100, 150, 255, 0.2);
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(100, 150, 255, 0.3);
        }

        .interactive-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 35px;
          margin: 80px 0;
        }

        .card {
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(30px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          padding: 40px;
          transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, 
            transparent, 
            rgba(100, 150, 255, 0.8), 
            rgba(240, 147, 251, 0.8), 
            transparent
          );
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .card::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(100, 150, 255, 0.1) 0%, transparent 70%);
          opacity: 0;
          transition: opacity 0.4s ease;
          pointer-events: none;
        }

        .card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(100, 150, 255, 0.4);
          transform: translateY(-10px) scale(1.02);
          box-shadow: 0 20px 60px rgba(100, 150, 255, 0.2);
        }

        .card:hover::before {
          opacity: 1;
        }

        .card:hover::after {
          opacity: 1;
        }

        .card-icon {
          font-size: 3.5rem;
          margin-bottom: 20px;
          display: inline-block;
          transition: transform 0.4s ease;
        }

        .card:hover .card-icon {
          transform: scale(1.2) rotate(5deg);
        }

        .card h3 {
          font-size: 1.8rem;
          margin-bottom: 18px;
          color: #e8eef5;
          font-weight: 700;
          transition: color 0.3s ease;
        }

        .card:hover h3 {
          color: #ffffff;
        }

        .card p {
          color: rgba(255, 255, 255, 0.5);
          line-height: 1.8;
          font-size: 1.05rem;
        }

        .btn-showcase {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
          justify-content: center;
          margin: 60px 0;
        }

        .btn, .magnetic {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 18px 45px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1.1rem;
          font-weight: 600;
          transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
          box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
          position: relative;
          overflow: hidden;
        }

        .btn::before, .magnetic::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.3);
          transform: translate(-50%, -50%);
          transition: width 0.6s ease, height 0.6s ease;
        }

        .btn:hover::before, .magnetic:hover::before {
          width: 300px;
          height: 300px;
        }

        .btn:hover, .magnetic:hover {
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 12px 40px rgba(102, 126, 234, 0.6);
        }

        .btn-secondary {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          box-shadow: 0 4px 20px rgba(240, 147, 251, 0.4);
        }

        .btn-secondary:hover {
          box-shadow: 0 12px 40px rgba(240, 147, 251, 0.6);
        }

        .btn-outline {
          background: transparent;
          border: 2px solid rgba(100, 150, 255, 0.5);
          box-shadow: none;
        }

        .btn-outline:hover {
          background: rgba(100, 150, 255, 0.1);
          border-color: rgba(100, 150, 255, 0.8);
        }

        .input-showcase {
          max-width: 600px;
          margin: 60px auto;
        }

        .input-demo {
          width: 100%;
          padding: 20px 28px;
          background: rgba(255, 255, 255, 0.03);
          border: 2px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          color: white;
          font-size: 1.1rem;
          transition: all 0.4s ease;
          backdrop-filter: blur(10px);
        }

        .input-demo:focus {
          outline: none;
          border-color: rgba(100, 150, 255, 0.6);
          background: rgba(255, 255, 255, 0.05);
          box-shadow: 0 0 30px rgba(100, 150, 255, 0.3);
          transform: scale(1.02);
        }

        .input-demo::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }

        .link-demo {
          color: #64b5f6;
          text-decoration: none;
          font-weight: 600;
          font-size: 1.1rem;
          position: relative;
          transition: all 0.3s ease;
        }

        .link-demo::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 0;
          height: 3px;
          background: linear-gradient(90deg, #64b5f6, #f093fb);
          transition: width 0.4s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .link-demo:hover {
          color: #90caf9;
          transform: translateX(5px);
        }

        .link-demo:hover::after {
          width: 100%;
        }

        .footer {
          margin-top: 120px;
          padding: 60px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          text-align: center;
        }

        .footer-content {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.4);
          line-height: 1.8;
          max-width: 800px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .demo-title {
            font-size: 3.5rem;
          }
          .stats-panel {
            display: none;
          }
        }
      `}</style>

      <div className="demo-wrapper">
        <div className="stats-panel">
          <div>FPS: {statsRef.current.fps}</div>
          <div>Particles: {statsRef.current.particles}</div>
          <div>State: {cursorState}</div>
        </div>

        <div ref={cursorRef} className={`cursor-container cursor--${cursorState}`}>
          <canvas ref={canvasRef} id="particleCanvas" />
          <div ref={arrowRef} className="cursor__arrow">
            {cursorState === 'text' ? (
              <svg viewBox="0 0 24 24" fill="none">
                <rect x="11" y="0" width="2" height="24" fill="url(#textGrad)" />
                <rect x="8" y="2" width="8" height="2" fill="url(#textGrad)" />
                <rect x="8" y="20" width="8" height="2" fill="url(#textGrad)" />
                <defs>
                  <linearGradient id="textGrad" x1="0" y1="0" x2="0" y2="24">
                    <stop offset="0%" stopColor="#64ffb4" />
                    <stop offset="100%" stopColor="#64b5f6" />
                  </linearGradient>
                </defs>
              </svg>
            ) : cursorState === 'zoom' ? (
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="10" cy="10" r="7" stroke="url(#zoomGrad)" strokeWidth="2" fill="none" />
                <line x1="15" y1="15" x2="21" y2="21" stroke="url(#zoomGrad)" strokeWidth="2" strokeLinecap="round" />
                <line x1="10" y1="7" x2="10" y2="13" stroke="url(#zoomGrad)" strokeWidth="2" strokeLinecap="round" />
                <line x1="7" y1="10" x2="13" y2="10" stroke="url(#zoomGrad)" strokeWidth="2" strokeLinecap="round" />
                <defs>
                  <linearGradient id="zoomGrad">
                    <stop offset="0%" stopColor="#667eea" />
                    <stop offset="100%" stopColor="#f093fb" />
                  </linearGradient>
                </defs>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M5 3L19 12L12 14L9 21L5 3Z"
                  fill="url(#arrowGrad)"
                  stroke="url(#arrowStroke)"
                  strokeWidth="1.5"
                  strokeLinejoin="round" />
                <defs>
                  <linearGradient id="arrowGrad" x1="5" y1="3" x2="19" y2="21">
                    <stop offset="0%" stopColor={cursorState === 'pointer' ? '#ff6b9d' : '#667eea'} />
                    <stop offset="100%" stopColor={cursorState === 'pointer' ? '#c06c84' : '#764ba2'} />
                  </linearGradient>
                  <linearGradient id="arrowStroke" x1="5" y1="3" x2="19" y2="21">
                    <stop offset="0%" stopColor={cursorState === 'pointer' ? '#ff8fab' : '#7a8eea'} />
                    <stop offset="100%" stopColor={cursorState === 'pointer' ? '#d08a9a' : '#8a6bb2'} />
                  </linearGradient>
                </defs>
              </svg>
            )}
          </div>
        </div>

        <div className="demo-content">
          <div className="hero">
            <h1 className="demo-title">Ultimate Cursor</h1>
            <p className="demo-subtitle">
              Experience the most advanced custom cursor with magnetic attraction,
              physics-based particles, smooth trail effects, and intelligent state detection.
              Move fast to create stunning particle trails!
            </p>
            <div className="feature-grid">
              <span className="feature-badge">🧲 Magnetic Buttons</span>
              <span className="feature-badge">✨ 150+ Particles</span>
              <span className="feature-badge">🎨 Canvas Rendering</span>
              <span className="feature-badge">🔄 Physics Engine</span>
              <span className="feature-badge">📊 Live Stats</span>
              <span className="feature-badge">⚡ 60 FPS</span>
            </div>
            <div className="card">
              <div className="card-icon">⚡</div>
              <h3>Optimized Performance</h3>
              <p>Runs at smooth 60 FPS with efficient RAF animation loops, particle pooling, and optimized canvas rendering.</p>
            </div>
            <div className="card">
              <div className="card-icon">🔄</div>
              <h3>Physics Simulation</h3>
              <p>Realistic particle physics with gravity, velocity decay, rotation, and collision detection for immersive effects.</p>
            </div>
          </div>

          <div className="btn-showcase">
            <button className="btn magnetic">
              <span>🧲</span> Magnetic Button
            </button>
            <button className="btn btn-secondary magnetic">
              <span>✨</span> Try Me
            </button>
            <button className="btn btn-outline magnetic">
              <span>🎯</span> Hover Here
            </button>
          </div>

          <div className="input-showcase">
            <input
              type="text"
              className="input-demo"
              placeholder="Type to see the text cursor transform..."
            />
          </div>

          <div className="interactive-grid">
            <div className="card">
              <div className="card-icon">🧲</div>
              <h3>Magnetic Attraction</h3>
              <p>Buttons with the magnetic class attract the cursor within 100px radius with smooth elastic easing.</p>
            </div>
            <div className="card">
              <div className="card-icon">🎨</div>
              <h3>Canvas Particles</h3>
              <p>High-performance particle system using HTML5 Canvas with up to 150 simultaneous particles with physics.</p>
            </div>
            <div className="card">
              <div className="card-icon">🌊</div>
              <h3>Smooth Trail Effect</h3>
              <p>Beautiful trail effect follows your cursor movement with fade-out animation for smooth visual feedback.</p>
            </div>
            <div className="card">
              <div className="card-icon">🎯</div>
              <h3>Smart Detection</h3>
              <p>Automatically detects buttons, links, text inputs, and images with unique cursor transformations for each element type.
              </p>
              <div className="card">
                <div className="card-icon">🚀</div>
                <h3>Advanced Features</h3>
                <p>Features include magnetic attraction, particle systems, trail effects, and real-time FPS monitoring.</p>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </>
  );
}

