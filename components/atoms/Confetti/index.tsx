import React from 'react';

export const Confetti: React.FC = () => {
  // Create 50 particles
  const particles = Array.from({ length: 50 });

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .confetti-piece {
          position: absolute;
          top: -20px;
          width: 10px;
          height: 10px;
          background: #ffd300;
          animation: fall 4s linear infinite;
        }
      `}</style>
      {particles.map((_, i) => {
        const left = Math.random() * 100;
        const animDelay = Math.random() * 4;
        const bg = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'][Math.floor(Math.random() * 5)];
        
        return (
          <div
            key={i}
            className="confetti-piece"
            style={{
              left: `${left}%`,
              animationDelay: `${animDelay}s`,
              backgroundColor: bg,
            }}
          />
        );
      })}
    </div>
  );
};