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
          opacity: isUnderwater ? 0.85 : 0.95, // Increased opacity from 0.6 to 0.85
          filter: isUnderwater 
            ? 'brightness(0.7) sepia(0.5) hue-rotate(180deg) saturate(1.2)' // Increased brightness, reduced heavy blue sepia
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
    // 5 stones perfectly loops
    const leftStones = Array.from({ length: 5 }).map((_, i) => ({
      key: `sl-${i}`,
      left: -14 + Math.random() * 8, // Moved a bit more towards the center
      size: 110 + Math.random() * 70, // Teeny tiny bit smaller (110px-180px)
      speed: 16,
      delay: -i * 3.2, // Closer together vertically
      imageIndex: Math.floor(Math.random() * 10) + 1,
      rotation: Math.random() * 360,
    }));

    const rightStones = Array.from({ length: 5 }).map((_, i) => ({
      key: `sr-${i}`,
      left: 74 + Math.random() * 8, // Moved a bit more towards the center
      size: 110 + Math.random() * 70, 
      speed: 16,
      delay: -(i * 3.2 + 1.6), // Interleave perfectly with left side
      imageIndex: Math.floor(Math.random() * 10) + 1,
      rotation: Math.random() * 360,
    }));

    return [...leftStones, ...rightStones];
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      
      {/* Sea Ground Texture Layer */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'url(/texture.png)',
        backgroundSize: '400px', // Made texture smaller (denser). 1600 is a multiple of 400, so the loop stays perfect!
        animation: 'scrollGround 16s linear infinite', // Perfectly synced with stones
      }} />

      {/* Underwater Stones Base Layer - Rendered BELOW the blue tint so they look glued to the floor */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {/* TEMPORARILY REMOVED STONES 
        {stones.map((s) => (
          <Stone 
            key={`uw-${s.key}`}
            {...s}
            size={s.size * 1.1} // Slightly smaller background (10% bigger instead of 25%)
            isUnderwater={true}
          />
        ))}
        */}
      </div>

      {/* Underwater Blue Tint Overlay (to make the texture and stones look deep underwater) */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, rgba(0,210,255,0.4) 0%, rgba(0,102,255,0.7) 100%)',
        mixBlendMode: 'multiply', // Blends the blue color with the ground texture
        pointerEvents: 'none',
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



      <style>{`
        @keyframes scrollGround {
          from { background-position: 0 0; }
          to { background-position: 0 1600px; }
        }
        @keyframes scrollDown {
          from { transform: translateY(0); }
          to { transform: translateY(1600px); }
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
