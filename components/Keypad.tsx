import React from 'react';

interface KeypadProps {
  onInput: (value: string) => void;
  onDelete: () => void;
  onClear: () => void;
  onEnter: () => void;
  disabled: boolean;
}

export default function Keypad({ onInput, onDelete, onClear, onEnter, disabled }: KeypadProps) {
  const btnBase = "active:scale-95 transition-transform rounded-lg font-bold text-xl md:text-2xl shadow-[0_4px_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-[4px] select-none touch-manipulation";
  const numBtn = `${btnBase} bg-blue-500 text-white hover:bg-blue-400 border-b-4 border-blue-700`;
  const actionBtn = `${btnBase} text-white border-b-4`;

  return (
    <div className="w-full h-full p-2 bg-gray-100 rounded-t-xl grid grid-cols-4 grid-rows-4 gap-2">
       {/* Row 1 */}
      <button className={numBtn} onClick={() => onInput('7')} disabled={disabled}>7</button>
      <button className={numBtn} onClick={() => onInput('8')} disabled={disabled}>8</button>
      <button className={numBtn} onClick={() => onInput('9')} disabled={disabled}>9</button>
      <button className={`${actionBtn} bg-red-500 hover:bg-red-400 border-red-700`} onClick={onDelete} disabled={disabled}>DEL</button>

      {/* Row 2 */}
      <button className={numBtn} onClick={() => onInput('4')} disabled={disabled}>4</button>
      <button className={numBtn} onClick={() => onInput('5')} disabled={disabled}>5</button>
      <button className={numBtn} onClick={() => onInput('6')} disabled={disabled}>6</button>
      <button className={`${actionBtn} bg-yellow-500 hover:bg-yellow-400 border-yellow-700`} onClick={onClear} disabled={disabled}>C</button>

      {/* Row 3 */}
      <button className={numBtn} onClick={() => onInput('1')} disabled={disabled}>1</button>
      <button className={numBtn} onClick={() => onInput('2')} disabled={disabled}>2</button>
      <button className={numBtn} onClick={() => onInput('3')} disabled={disabled}>3</button>
      
      {/* Row 4 (0 and GO) */}
      <button className={numBtn} onClick={() => onInput('0')} disabled={disabled}>0</button>
      
      {/* Enter Button spanning rows/cols */}
      <button 
        className={`${actionBtn} bg-green-500 hover:bg-green-400 border-green-700 col-span-3 row-start-4 col-start-2`} 
        onClick={onEnter} 
        disabled={disabled}
      >
        GO!
      </button>
    </div>
  );
}