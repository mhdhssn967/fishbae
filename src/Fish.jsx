import React, { useEffect, useRef, useState } from 'react';

const Fish = () => {
  const [targetX, setTargetX] = useState(window.innerWidth / 2);

  // Scaled down fish size
  const width = 96;
  const height = 144;
  
  // 5-segment kinematic joints and overlap
  const j1 = 35;
  const j2 = 65;
  const j3 = 90;
  const j4 = 115;
  const overlap = 6;

  useEffect(() => {
    const handleMove = (e) => {
      const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
      setTargetX(clientX);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove);
    setTargetX(window.innerWidth / 2);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
    };
  }, []);

  const requestRef = useRef();
  const stateRef = useRef({ x: window.innerWidth / 2 });

  // Particle pool for wake effect
  const poolSize = 30;
  const particlesRef = useRef(Array.from({ length: poolSize }, () => ({
    active: false, x: 0, y: 0, size: 0, life: 0, vx: 0, vy: 0
  })));
  const particleNodesRef = useRef([]);

  const [animState, setAnimState] = useState({
    x: window.innerWidth / 2,
    overallAngle: 0,
    headAngle: 0,
    upperBodyAngle: 0,
    midBodyAngle: 0,
    lowerBodyAngle: 0,
    tailAngle: 0,
  });

  useEffect(() => {
    const animate = () => {
      const state = stateRef.current;
      // Snappier initial movement for the head
      const dx = targetX - state.x;
      const vx = dx * 0.08;
      state.x += vx;

      // Track delayed velocities to create a physical "follow through" whip effect
      state.delayedVx1 = state.delayedVx1 ?? 0;
      state.delayedVx2 = state.delayedVx2 ?? 0;
      state.delayedVx3 = state.delayedVx3 ?? 0;
      state.delayedVx4 = state.delayedVx4 ?? 0;
      
      // Smoothly track overall rotation angle (capped to ~15 degrees = 0.26 rad)
      state.smoothOverallAngle = state.smoothOverallAngle ?? 0;
      const targetOverallAngle = Math.max(-0.26, Math.min(0.26, vx * 0.04));
      state.smoothOverallAngle += (targetOverallAngle - state.smoothOverallAngle) * 0.15;
      
      // Propagate velocity down the chain with delay
      state.delayedVx1 += (vx - state.delayedVx1) * 0.2;
      state.delayedVx2 += (state.delayedVx1 - state.delayedVx2) * 0.2;
      state.delayedVx3 += (state.delayedVx2 - state.delayedVx3) * 0.2;
      state.delayedVx4 += (state.delayedVx3 - state.delayedVx4) * 0.2;

      const time = performance.now() * 0.008;
      
      setAnimState({
        x: state.x,
        overallAngle: state.smoothOverallAngle, 
        headAngle: Math.sin(time) * 0.08 + (vx * 0.015), 
        upperBodyAngle: Math.sin(time - 1.0) * 0.10 - (state.delayedVx1 * 0.02),
        midBodyAngle: Math.sin(time - 2.0) * 0.14 - (state.delayedVx2 * 0.03),
        lowerBodyAngle: Math.sin(time - 3.0) * 0.18 - (state.delayedVx3 * 0.04),
        tailAngle: Math.sin(time - 4.0) * 0.25 - (state.delayedVx4 * 0.06),
      });

      // Update wake particles
      const particles = particlesRef.current;
      const spawnChance = 0.6 + Math.abs(vx) * 0.25; // Increased spawn chance for thicker trail
      if (Math.random() < spawnChance) {
        const p = particles.find(p => !p.active);
        if (p) {
          p.active = true;
          // Spawn right under the main body
          p.x = state.x + (Math.random() * 20 - 10);
          p.y = (window.innerHeight * 0.8 - (height / 2)) + height * 0.45 + (Math.random() * 10 - 5); 
          p.size = 15 + Math.random() * 15; // Increased starting size
          p.life = 1.0;
          // Slower particle velocity
          p.vx = -vx * 0.2 + (Math.random() - 0.5) * 1.5;
          p.vy = 2 + Math.random() * 1.5;
        }
      }

      particles.forEach((p, i) => {
        const node = particleNodesRef.current[i];
        if (p.active) {
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.015; // Fade out slower so the trail is longer
          p.size += 0.6;  // Expand slightly faster as they rise
          
          if (p.life <= 0) {
            p.active = false;
          }
          
          if (node) {
            node.style.transform = `translate(${p.x - p.size/2}px, ${p.y - p.size/2}px)`;
            node.style.opacity = p.life;
            node.style.width = `${p.size}px`;
            node.style.height = `${p.size}px`;
            node.style.display = 'block';
          }
        } else {
          if (node) {
            node.style.display = 'none';
          }
        }
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [targetX]);

  const { x, overallAngle, headAngle, upperBodyAngle, midBodyAngle, lowerBodyAngle, tailAngle } = animState;
  
  // The neck joint is the anchor point for the kinematic chain
  const baseJointY = window.innerHeight * 0.8 - (height / 2);

  const imgStyle = {
    display: 'block',
    width: '100%',
    height: `${height}px`,
    filter: 'saturate(1.5) contrast(1.1) brightness(1.05)', // Make fish more vibrant
  };

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 100 }}>
      {/* Wake Particles Layer */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: poolSize }).map((_, i) => (
          <div
            key={`wake-${i}`}
            ref={el => particleNodesRef.current[i] = el}
            style={{
              position: 'absolute',
              left: 0, top: 0,
              borderRadius: '50%',
              border: '2px solid rgba(255, 255, 255, 0.8)', // Much more visible border
              background: 'rgba(255, 255, 255, 0.3)', // Whiter inside
              boxShadow: '0 0 12px rgba(255,255,255,0.6)', // Stronger glow effect
              display: 'none',
              pointerEvents: 'none',
              // Add a subtle blur for a more underwater feel
              filter: 'blur(1px)'
            }}
          />
        ))}
      </div>

      {/* Anchor Point (Neck) */}
      <div style={{ 
        position: 'absolute', left: x, top: baseJointY,
        transform: `rotate(${overallAngle}rad)`,
        // Origin is roughly the center of the head/neck area
        transformOrigin: '0 0'
      }}>
        
        {/* Head Segment */}
        <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `rotate(${headAngle}rad)` }}>
          <div style={{ position: 'absolute', left: -width / 2, width: width, top: 0, height: j1 + overlap, overflow: 'hidden' }}>
            <img src="/fishnew.svg" style={{ ...imgStyle, transform: 'translateY(0)' }} alt="head" />
          </div>

          {/* Upper Body Segment */}
          <div style={{ position: 'absolute', left: 0, top: j1, transformOrigin: '0 0', transform: `rotate(${upperBodyAngle}rad)` }}>
            <div style={{ position: 'absolute', left: -width / 2, width: width, top: -overlap, height: (j2 - j1) + overlap * 2, overflow: 'hidden' }}>
              <img src="/fishnew.svg" style={{ ...imgStyle, transform: `translateY(-${j1 - overlap}px)` }} alt="upper-body" />
            </div>

            {/* Mid Body Segment */}
            <div style={{ position: 'absolute', left: 0, top: j2 - j1, transformOrigin: '0 0', transform: `rotate(${midBodyAngle}rad)` }}>
              <div style={{ position: 'absolute', left: -width / 2, width: width, top: -overlap, height: (j3 - j2) + overlap * 2, overflow: 'hidden' }}>
                <img src="/fishnew.svg" style={{ ...imgStyle, transform: `translateY(-${j2 - overlap}px)` }} alt="mid-body" />
              </div>

              {/* Lower Body Segment */}
              <div style={{ position: 'absolute', left: 0, top: j3 - j2, transformOrigin: '0 0', transform: `rotate(${lowerBodyAngle}rad)` }}>
                <div style={{ position: 'absolute', left: -width / 2, width: width, top: -overlap, height: (j4 - j3) + overlap * 2, overflow: 'hidden' }}>
                  <img src="/fishnew.svg" style={{ ...imgStyle, transform: `translateY(-${j3 - overlap}px)` }} alt="lower-body" />
                </div>

                {/* Tail Segment */}
                <div style={{ position: 'absolute', left: 0, top: j4 - j3, transformOrigin: '0 0', transform: `rotate(${tailAngle}rad)` }}>
                  <div style={{ position: 'absolute', left: -width / 2, width: width, top: -overlap, height: height - j4 + overlap, overflow: 'hidden' }}>
                    <img src="/fishnew.svg" style={{ ...imgStyle, transform: `translateY(-${j4 - overlap}px)` }} alt="tail" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Fish;
