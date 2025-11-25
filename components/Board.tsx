import React, { useMemo } from 'react';
import { Coordinate, Theme, GameStatus } from '../types';
import { GRID_SIZE } from '../constants';

interface BoardProps {
  snake: Coordinate[];
  food: Coordinate;
  theme: Theme;
  status: GameStatus;
}

const Board: React.FC<BoardProps> = ({ snake, food, theme, status }) => {
  const gridStyle = useMemo(() => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
    gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
    backgroundColor: theme.backgroundColor,
    borderColor: theme.borderColor,
  }), [theme]);

  // Create a flattened array of cells for rendering
  const cells = useMemo(() => {
    return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
      const x = i % GRID_SIZE;
      const y = Math.floor(i / GRID_SIZE);
      return { x, y, id: i };
    });
  }, []);

  const isSnakeHead = (x: number, y: number) => snake[0].x === x && snake[0].y === y;
  const isSnakeBody = (x: number, y: number) => {
    // Skip head, check rest
    return snake.slice(1).some(segment => segment.x === x && segment.y === y);
  };
  const isFood = (x: number, y: number) => food.x === x && food.y === y;

  return (
    <div className="relative">
      <div 
        className="w-full max-w-[500px] aspect-square border-4 rounded-xl shadow-2xl overflow-hidden relative"
        style={gridStyle}
      >
        {/* Optional: CSS Grid Lines overlay if needed, or we can just rely on background color contrast */}
        <div 
           className="absolute inset-0 pointer-events-none opacity-20"
           style={{ 
             backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`,
             backgroundSize: `${100/GRID_SIZE}% ${100/GRID_SIZE}%`
           }}
        />

        {cells.map((cell) => {
          const isHead = isSnakeHead(cell.x, cell.y);
          const isBody = isSnakeBody(cell.x, cell.y);
          const isFoodCell = isFood(cell.x, cell.y);

          let bg = 'transparent';
          let radius = '0';
          let zIndex = 0;
          let transform = 'scale(1)';

          if (isHead) {
            bg = theme.snakeHeadColor;
            radius = '4px';
            zIndex = 10;
            transform = 'scale(1.1)';
          } else if (isBody) {
            bg = theme.snakeColor;
            radius = '2px';
            zIndex = 5;
          } else if (isFoodCell) {
            bg = theme.foodColor;
            radius = '50%';
            zIndex = 8;
            transform = 'scale(0.8)';
          }

          return (
            <div
              key={cell.id}
              className="w-full h-full transition-all duration-100 ease-in-out"
              style={{
                backgroundColor: bg,
                borderRadius: radius,
                zIndex: zIndex,
                transform: transform,
                boxShadow: isHead || isBody ? '0 1px 2px rgba(0,0,0,0.3)' : 'none'
              }}
            />
          );
        })}
      </div>

      {status === GameStatus.GAME_OVER && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-lg z-20">
          <div className="text-center animate-bounce-slow">
            <h2 className="text-4xl font-bold text-white mb-2" style={{ textShadow: '0 0 10px rgba(255,255,255,0.5)' }}>GAME OVER</h2>
            <p className="text-gray-200">Press Restart to try again</p>
          </div>
        </div>
      )}
      
      {status === GameStatus.PAUSED && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-lg z-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white tracking-widest">PAUSED</h2>
          </div>
        </div>
      )}
    </div>
  );
};

export default Board;