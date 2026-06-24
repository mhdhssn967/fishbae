import React, { useMemo } from 'react';

const Bubble = ({ left, size, speed, delay }) => (
  <div
    style={{
      position: 'absolute',
      left: `${left}%`,
      top: '-50px',
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      border: '2px solid rgba(255,255,255,0.6)',
      background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.2))',
      animation: `scrollDown ${speed}s linear infinite, swayBubble 2s ease-in-out infinite alternate`,
      animationDelay: `${delay}s, ${delay}s`,
    }}
  />
);

const Stone = ({ left, size, speed, delay, imageIndex, rotation, isUnderwater }) => (
  <div
    style={{
      position: 'absolute',
      left: `${left}%`,
      top: '-200px',
      animation: `scrollDown ${speed}s linear infinite`,
      animationDelay: `${delay}s`,
      zIndex: isUnderwater ? 1 : 10,
    }}
  >
    <img
      src={`/environment/stone${imageIndex}.png`}
      style={{
        width: `${size}px`,
        height: 'auto',
        opacity: isUnderwater ? 0.6 : 0.95,
        filter: isUnderwater 
          ? 'brightness(0.35) sepia(0.8) hue-rotate(180deg) saturate(1.5)' 
          : 'brightness(1.1) contrast(1.1)', 
        transform: `rotate(${rotation}deg)`,
        // To keep them centered on each other, translate based on size difference isn't strictly necessary 
        // if they spawn from top-left, but we can center it using translate
        marginLeft: isUnderwater ? `-${size * 0.125}px` : '0px',
        marginTop: isUnderwater ? `-${size * 0.125}px` : '0px',
      }}
      alt="stone"
    />
  </div>
);

const Environment = () => {
  const stones = useMemo(() => {
    // 5 stones over 10 seconds perfectly loops every 2 seconds
    const leftStones = Array.from({ length: 5 }).map((_, i) => ({
      key: `sl-${i}`,
      left: -22 + Math.random() * 8, // Moved slightly right
      size: 110 + Math.random() * 70, // Teeny tiny bit smaller (110px-180px)
      speed: 10,
      delay: -i * 2.0, // Closer together vertically
      imageIndex: Math.floor(Math.random() * 10) + 1,
      rotation: Math.random() * 360,
    }));

    const rightStones = Array.from({ length: 5 }).map((_, i) => ({
      key: `sr-${i}`,
      left: 82 + Math.random() * 8, // Moved further towards the right
      size: 110 + Math.random() * 70, 
      speed: 10,
      delay: -(i * 2.0 + 1.0), // Interleave perfectly with left side
      imageIndex: Math.floor(Math.random() * 10) + 1,
      rotation: Math.random() * 360,
    }));

    return [...leftStones, ...rightStones];
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      
      {/* Vibrant Deep Water Base Gradient */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #00d2ff 0%, #0066ff 100%)',
      }} />

      {/* Underwater Stones Base Layer - Rendered BELOW Caustics */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {stones.map((s) => (
          <Stone 
            key={`uw-${s.key}`}
            {...s}
            size={s.size * 1.1} // Slightly smaller background (10% bigger instead of 25%)
            isUnderwater={true}
          />
        ))}
      </div>

      {/* Caustics Layer 1 */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'url(/water_caustics.png)',
        backgroundSize: '800px',
        opacity: 0.45,
        mixBlendMode: 'overlay',
        animation: 'scrollBg1 10s linear infinite',
      }} />

      {/* Caustics Layer 2 (Parallax Depth) */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'url(/water_caustics.png)',
        backgroundSize: '1200px',
        opacity: 0.25,
        mixBlendMode: 'overlay',
        animation: 'scrollBg2 6s linear infinite',
      }} />

      {/* Bubbles */}
      {Array.from({ length: 30 }).map((_, i) => (
        <Bubble 
          key={`b-${i}`}
          left={Math.random() * 100}
          size={4 + Math.random() * 8} 
          speed={3 + Math.random() * 4}
          delay={Math.random() * -10} 
        />
      ))}

      {/* Surface Stones Layer - Rendered ABOVE Caustics */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {stones.map((s) => (
          <Stone 
            key={`sf-${s.key}`}
            {...s}
            isUnderwater={false}
          />
        ))}
      </div>

      <style>{`
        @keyframes scrollBg1 {
          from { background-position: 0 0; }
          to { background-position: 0 800px; }
        }
        @keyframes scrollBg2 {
          from { background-position: 0 0; }
          to { background-position: 0 1200px; }
        }
        @keyframes scrollDown {
          from { transform: translateY(0); }
          to { transform: translateY(120vh); }
        }
        @keyframes swayBubble {
          from { margin-left: -15px; }
          to { margin-left: 15px; }
        }
      `}</style>
    </div>
  );
};

export default Environment;
