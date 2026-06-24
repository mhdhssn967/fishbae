import React from 'react';
import Fish from './Fish';
import Environment from './Environment';

const Game = () => {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#ffffff', overflow: 'hidden', position: 'relative' }}>
      <Environment />
      <Fish />
      
      {/* Real Water Surface Layer (Top Most) */}
      <div style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 101,
        backgroundImage: 'url(/water_caustics.png)',
        backgroundSize: '1000px',
        opacity: 0.4, // Increased opacity so it's more visible
        mixBlendMode: 'overlay', // Overlay blends better with the bright fish without washing it out
        animation: 'scrollSurfaceTop 6s linear infinite', // Sped up the animation
      }} />

      <style>{`
        @keyframes scrollSurfaceTop {
          from { background-position: 0 0; }
          to { background-position: 0 1000px; }
        }
      `}</style>
    </div>
  );
};

export default Game;
