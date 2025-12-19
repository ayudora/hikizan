import React, { useState, useCallback, useRef } from 'react';
import GameWorld from './components/GameWorld';
import Keypad from './components/Keypad';
import { 
    QUESTIONS_PER_STAGE, BOSS_START_ID, TOTAL_QUESTIONS, BLOCK_INTERVAL, MAX_NORMAL_QUESTIONS, BOSS_STAGE_QUESTIONS
} from './constants';
import { initAudio, playBGM, playSound } from './services/audioService';
import { GameStatus, Problem, FloatingText, ProblemType } from './types';

export default function App() {
  // --- State ---
  const [status, setStatus] = useState<GameStatus>('title');
  const [currentQuestionId, setCurrentQuestionId] = useState(0);
  const [score, setScore] = useState(0);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [inputVal, setInputVal] = useState('');
  const [message, setMessage] = useState('');
  const [messageColor, setMessageColor] = useState('text-gray-700');
  
  // Visual States
  const [scrollX, setScrollX] = useState(0);
  const [blockHitState, setBlockHitState] = useState<{ [key: number]: string }>({});
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [bossState, setBossState] = useState({ damage: false, visible: true, fireballAnim: false });
  
  // Player Animation State
  const [playerState, setPlayerState] = useState({
    y: 0,
    rotate: 0,
    isRunning: false,
    isShaking: false,
    xOffset: 0
  });

  const [inputLocked, setInputLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  // --- Refs ---
  const floatingIdRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // --- Helpers ---
  const getStageClass = (qId: number) => {
    if (qId >= BOSS_START_ID) return 'stage-boss bg-[#e57373]'; // Boss
    const stageNum = Math.ceil(qId / QUESTIONS_PER_STAGE);
    if (stageNum === 1) return 'stage-1 bg-[#64b5f6]';
    if (stageNum === 2) return 'stage-2 bg-[#ffb74d]';
    return 'stage-3 bg-[#424242]';
  };

  const generateProblem = useCallback((qId: number) => {
    let M_max;
    let stageNum = Math.ceil(qId / QUESTIONS_PER_STAGE);

    if (qId >= BOSS_START_ID) {
        M_max = 50; 
    } else if (stageNum === 1) M_max = 18;
    else if (stageNum === 2) M_max = 25;
    else M_max = 35;

    let M, S, D;
    do {
        M = Math.floor(Math.random() * (M_max - 10)) + 11;
        S = Math.floor(Math.random() * (M - 1)) + 1;
        D = M - S;
    } while (D < 1 || D > 10);

    let type: ProblemType = 'D';
    let qText = `${M} - ${S} = ?`;
    let answer = D;

    if (qId >= BOSS_START_ID) {
        // Boss Logic: Random types
        const r = Math.floor(Math.random() * 3);
        if (r === 0) {
             // Default
        } else if (r === 1) {
            type = 'M';
            qText = `? - ${S} = ${D}`;
            answer = M;
        } else {
            type = 'S';
            qText = `${M} - ? = ${D}`;
            answer = S;
        }
    }

    setProblem({
        minuend: M, subtrahend: S, difference: D,
        type, questionText: qText, correctAnswer: answer
    });
    setInputVal('');
    setInputLocked(false);
    setMessage('');
    
    // Focus input on PC
    setTimeout(() => {
        if(window.innerWidth > 768) inputRef.current?.focus();
    }, 100);

  }, []);

  // --- Actions ---
  const startGame = async () => {
    await initAudio();
    playBGM('normal');
    setStatus('playing');
    setScore(0);
    setCurrentQuestionId(1);
    setBlockHitState({});
    setBossState({ damage: false, visible: true, fireballAnim: false });
    setPlayerState({ y: 0, rotate: 0, isRunning: false, isShaking: false, xOffset: 0 });
    
    // Initial Move
    moveToLevel(1);
  };

  const moveToLevel = (level: number) => {
    setWrongAttempts(0);
    setInputLocked(true); // Lock during movement

    if (level > TOTAL_QUESTIONS) {
        handleGameClear();
        return;
    }

    if (level === BOSS_START_ID) {
        playBGM('boss');
        setMessage('DRAGON APPEARED!');
        setMessageColor('text-red-600');
    }

    // Scroll World
    if (level < BOSS_START_ID) {
        setPlayerState(prev => ({ ...prev, isRunning: true }));
        const targetX = -(level * BLOCK_INTERVAL);
        setScrollX(targetX);
        
        setTimeout(() => {
            setPlayerState(prev => ({ ...prev, isRunning: false }));
            generateProblem(level);
        }, 1000);
    } else {
        // Boss battle, just change problem, no scroll
        generateProblem(level);
    }
  };

  const handleInput = (val: string) => {
    if (inputLocked) return;
    if (inputVal.length < 2) setInputVal(prev => prev + val);
  };
  
  const handleDelete = () => {
    if (inputLocked) return;
    setInputVal(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (inputLocked) return;
    setInputVal('');
  };

  const checkAnswer = () => {
    if (inputLocked || !problem) return;
    if (!inputVal) return;

    const userAns = parseInt(inputVal, 10);
    
    if (userAns === problem.correctAnswer) {
        handleCorrect();
    } else {
        handleIncorrect();
    }
  };

  const handleCorrect = () => {
    setInputLocked(true);
    const isBoss = currentQuestionId >= BOSS_START_ID;
    
    // Score
    let base = isBoss ? 300 : 100;
    let pts = Math.max(10, base - (wrongAttempts * 10));
    setScore(s => s + pts);
    
    setMessage(`CORRECT! (${problem?.correctAnswer})`);
    setMessageColor('text-green-600');

    playSound('jump');

    if (isBoss) {
        // Boss Animation: Jump Forward
        setPlayerState(prev => ({ ...prev, xOffset: 200, y: 150, rotate: 360 }));
        
        setTimeout(() => {
            playSound('bossHit');
            setBossState(prev => ({ ...prev, damage: true }));
            addFloatingText(pts, 300, 150);

            setTimeout(() => setBossState(prev => ({ ...prev, damage: false })), 500);

            setTimeout(() => {
                // Return
                setPlayerState(prev => ({ ...prev, xOffset: 0, y: 0, rotate: 0 }));
                setTimeout(() => {
                    setCurrentQuestionId(prev => {
                        const next = prev + 1;
                        moveToLevel(next);
                        return next;
                    });
                }, 300);
            }, 600);
        }, 400);

    } else {
        // Normal Animation: Jump Up
        setPlayerState(prev => ({ ...prev, y: 140 })); // Jump to block height (200px - char height)
        
        setTimeout(() => {
            playSound('coin');
            setBlockHitState(prev => ({ ...prev, [currentQuestionId]: problem?.difference.toString() || '' }));
            addFloatingText(pts, 120, 150);

            // Land
            setTimeout(() => {
                setPlayerState(prev => ({ ...prev, y: 0 }));
                setTimeout(() => {
                     setCurrentQuestionId(prev => {
                        const next = prev + 1;
                        moveToLevel(next);
                        return next;
                    });
                }, 500);
            }, 250);
        }, 250);
    }
  };

  const handleIncorrect = () => {
    playSound('bump');
    setWrongAttempts(prev => prev + 1);
    setMessage(`WRONG! -10 PTS`);
    setMessageColor('text-red-500');
    setInputVal('');
    inputRef.current?.focus();

    // Shake Player
    setPlayerState(prev => ({ ...prev, isShaking: true }));
    setTimeout(() => setPlayerState(prev => ({ ...prev, isShaking: false })), 200);

    if (currentQuestionId >= BOSS_START_ID) {
        // Boss Attack
        setMessage(`WRONG! It was ${problem?.correctAnswer}. FIRE!`);
        setBossState(prev => ({ ...prev, fireballAnim: true }));
        playSound('bossFire');
        setTimeout(() => setBossState(prev => ({ ...prev, fireballAnim: false })), 1000);
    }
  };

  const handleGameClear = () => {
    playBGM('win');
    setStatus('clear');
    
    // Boss defeat anim
    setBossState(prev => ({ ...prev, visible: false }));

    // Run to goal
    setTimeout(() => {
        setPlayerState(prev => ({ ...prev, isRunning: true }));
        const targetX = -((TOTAL_QUESTIONS + 1) * BLOCK_INTERVAL);
        setScrollX(targetX);
        
        setTimeout(() => {
            setPlayerState(prev => ({ ...prev, isRunning: false }));
            // Show clear screen managed by 'status' state
        }, 2500);
    }, 1000);
  };

  const addFloatingText = (pts: number, x: number, y: number) => {
      const id = floatingIdRef.current++;
      setFloatingTexts(prev => [...prev, { id, text: pts.toString(), x, y }]);
      setTimeout(() => {
          setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
      }, 1000);
  };

  // --- Render ---
  return (
    <div className="flex flex-col h-[100dvh] bg-gray-900 text-gray-800 overflow-hidden">
      
      {/* 1. Header Area (Score/Stage) */}
      <div className="flex-none bg-white p-2 flex justify-between items-center shadow-md z-20">
         <span className="font-bold text-sm md:text-xl text-blue-800">SCORE: {score}</span>
         <span className="font-bold text-sm md:text-xl text-orange-600">
             {currentQuestionId > MAX_NORMAL_QUESTIONS 
                ? `FINAL (${currentQuestionId - MAX_NORMAL_QUESTIONS}/${BOSS_STAGE_QUESTIONS})` 
                : `STAGE ${Math.ceil(currentQuestionId/QUESTIONS_PER_STAGE)} (${(currentQuestionId-1)%QUESTIONS_PER_STAGE + 1}/${QUESTIONS_PER_STAGE})`}
         </span>
      </div>

      {/* 2. Game Viewport (Flexible height, but prioritize showing) */}
      <div className="flex-shrink relative w-full aspect-video md:aspect-[21/9] bg-black border-b-4 border-gray-700 mx-auto max-w-[1200px]" style={{ minHeight: '30vh' }}>
          <GameWorld 
            currentQuestionId={currentQuestionId}
            playerState={playerState}
            scrollX={scrollX}
            blockHitState={blockHitState}
            bossState={bossState}
            floatingTexts={floatingTexts}
            stageClass={getStageClass(currentQuestionId)}
          />

           {/* Overlay Screens */}
           {status === 'title' && (
             <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-center z-50 text-white p-4">
               <h1 className="font-pixel text-3xl md:text-5xl text-yellow-400 mb-6 drop-shadow-md leading-tight">
                 SUPER<br/>MATH BROS.
               </h1>
               <button onClick={startGame} className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg animate-bounce border-4 border-white">
                 GAME START
               </button>
             </div>
           )}

           {status === 'clear' && !playerState.isRunning && (
             <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center text-center z-50 text-white">
                <h2 className="font-pixel text-3xl md:text-4xl text-yellow-300 mb-4">COURSE CLEAR!</h2>
                <div className="text-2xl mb-8 font-bold">SCORE: {score}</div>
                <button onClick={startGame} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg border-4 border-white">
                 REPLAY
               </button>
             </div>
           )}
      </div>

      {/* 3. Control Panel (Fills remaining space) */}
      <div className="flex-grow flex flex-col bg-white w-full max-w-[800px] mx-auto overflow-hidden">
        
        {/* Question & Message */}
        <div className="flex-none p-2 text-center">
            <div className="text-3xl md:text-5xl font-black text-indigo-800 h-10 md:h-14 flex items-center justify-center">
                {problem ? problem.questionText : 'READY?'}
            </div>
            <div className={`h-6 text-base md:text-lg font-bold ${messageColor} truncate`}>
                {message}
            </div>
        </div>

        {/* Input Area */}
        <div className="flex-1 p-2 flex flex-col items-center justify-center min-h-0">
            {/* Desktop Input Layout (Hidden on mobile) */}
            <div className="hidden md:flex gap-4 items-center mb-4">
                <input 
                    ref={inputRef}
                    type="tel" 
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                    className="w-32 text-center text-4xl p-2 border-4 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none bg-gray-50"
                    placeholder="?"
                    autoComplete="off"
                    disabled={inputLocked}
                />
                <button 
                    onClick={checkAnswer}
                    disabled={inputLocked}
                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg border-b-4 border-green-700 active:border-b-0 active:mt-1 active:border-t-4 transition-all text-xl"
                >
                    GO!
                </button>
            </div>

            {/* Mobile Keypad Layout (Visible only on mobile/small screens) */}
            <div className="md:hidden flex flex-col w-full h-full max-w-sm">
                {/* Virtual Display */}
                <div className="flex justify-center mb-2">
                    <div className="w-24 h-12 bg-gray-50 border-2 border-gray-300 rounded flex items-center justify-center text-3xl font-bold text-gray-800 shadow-inner">
                        {inputVal || '?'}
                    </div>
                </div>
                {/* Keypad Grid (Takes remaining space) */}
                <div className="flex-1 min-h-0">
                     <Keypad 
                        onInput={handleInput} 
                        onDelete={handleDelete} 
                        onClear={handleClear} 
                        onEnter={checkAnswer}
                        disabled={inputLocked}
                     />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}