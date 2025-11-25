import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, RotateCcw, Pause } from 'lucide-react';
import { Direction, GameStatus, Theme } from '../types';

interface ControlsProps {
  onMove: (dir: Direction) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  status: GameStatus;
  theme: Theme;
}

const Controls: React.FC<ControlsProps> = ({ onMove, onStart, onPause, onReset, status, theme }) => {
  const btnClass = "p-4 rounded-full active:scale-95 transition-transform shadow-lg backdrop-blur-md bg-white/10 border border-white/20";
  const iconClass = "w-6 h-6 sm:w-8 sm:h-8";
  
  return (
    <div className="flex flex-col gap-6 w-full max-w-[500px]">
      {/* Game Action Buttons */}
      <div className="flex justify-center gap-4">
        {status === GameStatus.IDLE || status === GameStatus.GAME_OVER ? (
          <button 
            onClick={onStart}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-lg transition-colors"
            style={{ backgroundColor: theme.snakeColor }}
          >
            <Play className="w-5 h-5" />
            {status === GameStatus.GAME_OVER ? 'Try Again' : 'Start Game'}
          </button>
        ) : (
          <button 
            onClick={status === GameStatus.PAUSED ? onStart : onPause}
            className="flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold shadow-lg transition-colors"
          >
             {status === GameStatus.PAUSED ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
             {status === GameStatus.PAUSED ? 'Resume' : 'Pause'}
          </button>
        )}
        
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold shadow-lg transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>

      {/* D-Pad for Mobile/Touch */}
      <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto sm:hidden pb-4">
        <div />
        <button 
          className={btnClass} 
          onClick={() => onMove(Direction.UP)}
          aria-label="Up"
        >
          <ArrowUp className={iconClass} style={{ color: theme.textColor }} />
        </button>
        <div />
        
        <button 
          className={btnClass}
          onClick={() => onMove(Direction.LEFT)}
          aria-label="Left"
        >
          <ArrowLeft className={iconClass} style={{ color: theme.textColor }} />
        </button>
        <button 
          className={btnClass}
          onClick={() => onMove(Direction.DOWN)}
          aria-label="Down"
        >
          <ArrowDown className={iconClass} style={{ color: theme.textColor }} />
        </button>
        <button 
          className={btnClass}
          onClick={() => onMove(Direction.RIGHT)}
          aria-label="Right"
        >
          <ArrowRight className={iconClass} style={{ color: theme.textColor }} />
        </button>
      </div>
      
      <div className="hidden sm:block text-center text-sm opacity-50 pt-2" style={{ color: theme.textColor }}>
        Use Arrow Keys or WASD to move
      </div>
    </div>
  );
};

export default Controls;