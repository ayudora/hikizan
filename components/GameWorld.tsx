import React, { useMemo } from 'react';
import { BLOCK_INTERVAL, PLAYER_DEFAULT_LEFT, TOTAL_QUESTIONS, BOSS_START_ID } from '../constants';
import { FloatingText } from '../types';

interface GameWorldProps {
  currentQuestionId: number;
  playerState: {
    y: number; // 0 is ground
    rotate: number;
    isRunning: boolean;
    isShaking: boolean;
    xOffset: number; // For boss jump animation
  };
  scrollX: number;
  blockHitState: { [key: number]: string }; // id -> text (if hit)
  bossState: {
    damage: boolean;
    visible: boolean;
    fireballAnim: boolean;
  };
  floatingTexts: FloatingText[];
  stageClass: string;
}

export default function GameWorld({
  currentQuestionId,
  playerState,
  scrollX,
  blockHitState,
  bossState,
  floatingTexts,
  stageClass,
}: GameWorldProps) {
  // Generate clouds only once
  const clouds = useMemo(() => {
    const arr = [];
    const width = (TOTAL_QUESTIONS + 3) * BLOCK_INTERVAL;
    for (let i = 0; i < 30; i++) {
      arr.push({
        id: i,
        left: Math.random() * width,
        top: Math.random() * 150 + 20,
        width: Math.random() * 60 + 40,
        height: Math.random() * 20 + 20,
      });
    }
    return arr;
  }, []);

  // Generate blocks
  const blocks = useMemo(() => {
    const arr = [];
    for (let i = 1; i <= TOTAL_QUESTIONS; i++) {
      if (i >= BOSS_START_ID) continue; // No blocks in boss stage
      arr.push(i);
    }
    return arr;
  }, []);

  return (
    <div className={`relative w-full h-full overflow-hidden border-4 border-white rounded-lg shadow-xl transition-colors duration-1000 ${stageClass}`}>
      {/* World Container */}
      <div 
        className="absolute top-0 left-0 h-full flex transition-transform duration-1000 ease-in-out"
        style={{ transform: `translateX(${scrollX}px)`, width: `${(TOTAL_QUESTIONS + 5) * BLOCK_INTERVAL}px` }}
      >
        {/* Clouds */}
        {clouds.map((cloud) => (
          <div
            key={cloud.id}
            className="absolute bg-white rounded-full opacity-80"
            style={{
              left: cloud.left,
              top: cloud.top,
              width: cloud.width,
              height: cloud.height,
            }}
          />
        ))}

        {/* Blocks */}
        {blocks.map((id) => (
          <div
            key={id}
            className={`absolute w-[50px] h-[50px] border-4 border-black flex items-center justify-center font-pixel text-xl z-10 transition-transform duration-100
              ${blockHitState[id] ? 'bg-[#885818] text-white shadow-[inset_4px_4px_0_#a06820]' : 'bg-[#f89800] text-black shadow-[inset_4px_4px_0_#ffce6d,inset_-4px_-4px_0_#c07000]'}
            `}
            style={{
              left: PLAYER_DEFAULT_LEFT + id * BLOCK_INTERVAL,
              bottom: '200px',
            }}
          >
            {blockHitState[id] ? (
              <span className="text-shadow-sm">{blockHitState[id]}</span>
            ) : (
              <span className="animate-blink">?</span>
            )}
          </div>
        ))}

        {/* Boss Dragon */}
        {currentQuestionId >= BOSS_START_ID && (
          <div 
            className={`absolute bottom-[60px] z-20 w-[160px] h-[160px] transition-all duration-500 ${bossState.damage ? 'animate-shake-red' : ''}`}
            style={{ 
              left: PLAYER_DEFAULT_LEFT + BOSS_START_ID * BLOCK_INTERVAL - 100,
              opacity: bossState.visible ? 1 : 0,
              transform: !bossState.visible ? "rotate(720deg) scale(0)" : "none"
            }}
          >
             {/* Dragon SVG */}
             <svg className="w-full h-full drop-shadow-md" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <path d="M20,40 Q5,20 30,10 L40,40 Z" fill="#aa0000" stroke="black" strokeWidth="2" />
                <path d="M80,40 Q95,20 70,10 L60,40 Z" fill="#aa0000" stroke="black" strokeWidth="2" />
                <ellipse cx="50" cy="70" rx="30" ry="25" fill="#008800" stroke="black" strokeWidth="3" />
                <path d="M50,70 Q50,85 70,90" fill="none" stroke="#ffff00" strokeWidth="3" />
                <ellipse cx="50" cy="75" rx="15" ry="15" fill="#ccffcc" />
                <rect x="30" y="20" width="40" height="35" rx="5" fill="#00aa00" stroke="black" strokeWidth="3" />
                <circle cx="40" cy="35" r="5" fill="white" />
                <circle cx="42" cy="35" r="2" fill="black" />
                <circle cx="60" cy="35" r="5" fill="white" />
                <circle cx="58" cy="35" r="2" fill="black" />
                <path d="M35,28 L45,32" stroke="black" strokeWidth="3" />
                <path d="M65,28 L55,32" stroke="black" strokeWidth="3" />
                <circle cx="45" cy="45" r="2" fill="#004400" />
                <circle cx="55" cy="45" r="2" fill="#004400" />
                <path d="M35,20 L30,5 L40,20 Z" fill="#eeeeee" stroke="black" />
                <path d="M65,20 L70,5 L60,20 Z" fill="#eeeeee" stroke="black" />
                <path d="M40,55 L42,60 L44,55 Z" fill="white" />
                <path d="M56,55 L58,60 L60,55 Z" fill="white" />
            </svg>
            
            {/* Fireball */}
            {bossState.fireballAnim && (
                <div 
                    className="absolute top-[70px] left-0 w-[30px] h-[15px] bg-[#ff4400] rounded-full shadow-[0_0_10px_#ffff00,inset_0_0_5px_#ff8800] z-30 animate-fireball"
                />
            )}
          </div>
        )}

        {/* Goal Pole */}
        <div 
            className="absolute bottom-[60px] w-[10px] h-[200px] bg-green-500 border-2 border-black z-10"
            style={{ left: PLAYER_DEFAULT_LEFT + (TOTAL_QUESTIONS + 1) * BLOCK_INTERVAL }}
        >
            <div className="absolute left-[10px] top-[20px] w-[50px] h-[35px] bg-red-600 shadow-md"></div>
        </div>

        {/* Ground */}
        <div className="absolute bottom-0 w-full h-[60px] bg-[#e45c10] border-t-4 border-black z-10"
             style={{
                 backgroundImage: `linear-gradient(335deg, ${stageClass.includes('boss') ? '#580000' : '#c84c0c'} 23px, transparent 23px), linear-gradient(155deg, ${stageClass.includes('boss') ? '#580000' : '#c84c0c'} 23px, transparent 23px)`,
                 backgroundSize: '58px 58px',
                 backgroundColor: stageClass.includes('boss') ? '#580000' : '#e45c10',
                 borderColor: stageClass.includes('boss') ? '#8d0000' : '#000'
             }}
        />
        <div className={`absolute bottom-[56px] w-full h-[10px] border-t-4 z-10 ${stageClass.includes('boss') ? 'bg-[#330000] border-[#550000]' : 'bg-[#00a800] border-[#00c000]'}`} />
      </div>

      {/* Player (Relative to viewport for smooth jumping) */}
      <div 
        className="absolute z-30 w-[40px] h-[40px]"
        style={{
            left: PLAYER_DEFAULT_LEFT, // Base position is relative to viewport? Actually user code moves world, player is static horizontally usually
            bottom: '60px',
            transform: `translate(${playerState.xOffset}px, ${-playerState.y}px) rotate(${playerState.rotate}deg) ${playerState.isShaking ? 'translateX(-10px)' : ''}`,
            transition: playerState.isShaking ? 'transform 0.1s' : playerState.rotate !== 0 ? 'transform 0.4s ease-out' : 'transform 0.3s ease-out, bottom 0.3s ease-out',
        }}
      >
        <div className={`w-full h-full relative shadow-[inset_4px_0_0_#000] bg-red-600 ${playerState.isRunning ? 'animate-run' : ''}`}>
            <div className="absolute top-0 -right-1 w-[30px] h-[6px] bg-red-600"></div>
            <div className="absolute top-[5px] right-0 w-[25px] h-[20px] bg-[#ffcc99]">
                <div className="absolute top-[4px] right-[4px] w-[4px] h-[8px] bg-black"></div>
            </div>
            <div className="absolute bottom-0 w-full h-[15px] bg-blue-600">
                <div className="absolute bottom-[8px] left-[10px] w-[4px] h-[4px] bg-[#ffcc00]"></div>
            </div>
        </div>
      </div>

      {/* Floating Effects Layer */}
      {floatingTexts.map(ft => (
          <div 
            key={ft.id}
            className="absolute font-pixel font-bold text-yellow-300 text-2xl z-50 animate-float-up pointer-events-none"
            style={{ 
                left: ft.x, 
                bottom: ft.y,
                WebkitTextStroke: '1.5px #000'
            }}
          >
              +{ft.text}
          </div>
      ))}

    </div>
  );
}