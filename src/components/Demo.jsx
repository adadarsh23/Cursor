import { useState, useEffect, useRef, useCallback } from 'react';

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const cursorRef = useRef(null);
  const requestRef = useRef(null);
  const previousTimeRef = useRef(null);
  const targetPosition = useRef({ x: 0, y: 0 });

  // Smooth animation using RAF for better performance
  const animate = useCallback((time) => {
    if (previousTimeRef.current !== undefined) {
      setPosition(prev => {
        const dx = targetPosition.current.x - prev.x;
        const dy = targetPosition.current.y - prev.y;
        
        return {
          x: prev.x + dx * 0.15,
          y: prev.y + dy * 0.15
        };
      });
    }
    
    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    // Check if device supports hover (not touch-only)
    const hasHover = window.matchMedia('(hover: hover)').matches;
    if (!hasHover) {
      setIsHidden(true);
      return;
    }

    const handleMouseMove = (e) => {
      targetPosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseEnter = () => setIsHidden(false);
    const handleMouseLeave = () => setIsHidden(true);

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e) => {
      const target = e.target;
      const isClickable = 
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.onclick ||
        target.classList.contains('cursor-pointer') ||
        window.getComputedStyle(target).cursor === 'pointer';
      
      setIsPointer(isClickable);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseover', handleMouseOver);

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseover', handleMouseOver);
      
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [animate]);

  if (isHidden) return null;

  return (
    <>
      {/* Main cursor dot */}
      <div
        ref={cursorRef}
        className="pointer-events-none fixed z-[9999] mix-blend-difference"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translate(-50%, -50%)'
        }}
      >
        <div
          className={`rounded-full bg-white transition-all duration-150 ${
            isClicking ? 'scale-75' : isPointer ? 'scale-150' : 'scale-100'
          }`}
          style={{
            width: isPointer ? '12px' : '8px',
            height: isPointer ? '12px' : '8px'
          }}
        />
      </div>

      {/* Outer cursor ring */}
      <div
        className="pointer-events-none fixed z-[9998] mix-blend-difference"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'translate(-50%, -50%)',
          transition: 'width 0.2s ease, height 0.2s ease, opacity 0.2s ease'
        }}
      >
        <div
          className={`rounded-full border-2 border-white transition-all duration-200 ${
            isClicking ? 'scale-90 opacity-50' : 'scale-100 opacity-100'
          }`}
          style={{
            width: isPointer ? '48px' : '32px',
            height: isPointer ? '48px' : '32px'
          }}
        />
      </div>
    </>
  );
};

// Demo component showing cursor interactions
const Demo = () => {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-8">
      <CustomCursor />
      
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center space-y-4">
          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            Custom Cursor Demo
          </h1>
          <p className="text-slate-300 text-lg">
            Move your mouse around to see the custom cursor in action
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Interactive Card 1 */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 space-y-4 border border-white/20">
            <h2 className="text-2xl font-semibold">Interactive Elements</h2>
            <p className="text-slate-300">
              Hover over buttons and links to see the cursor expand
            </p>
            <div className="space-y-3">
              <button
                onClick={() => setCount(count + 1)}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/50"
              >
                Click Me ({count})
              </button>
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="block text-center text-blue-400 hover:text-blue-300 underline"
              >
                This is a link
              </a>
            </div>
          </div>

          {/* Interactive Card 2 */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 space-y-4 border border-white/20">
            <h2 className="text-2xl font-semibold">Features</h2>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                Smooth animations with RAF
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                Auto-hides on touch devices
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                Hover & click interactions
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">✓</span>
                Performance optimized
              </li>
            </ul>
          </div>
        </div>

        {/* More Interactive Elements */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <h3 className="text-xl font-semibold mb-4">Try These Interactions</h3>
          <div className="flex flex-wrap gap-4">
            <button className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              Button 1
            </button>
            <button className="bg-rose-500 hover:bg-rose-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              Button 2
            </button>
            <button className="bg-amber-500 hover:bg-amber-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              Button 3
            </button>
            <div className="cursor-pointer bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              Div with cursor-pointer
            </div>
          </div>
        </div>

        <footer className="text-center text-slate-400 text-sm">
          <p>Custom cursor will hide on touch devices automatically</p>
        </footer>
      </div>
    </div>
  );
};

export default Demo;