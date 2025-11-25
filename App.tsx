import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Direction, GameStatus, Coordinate, Theme } from './types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT, DEFAULT_THEME, INITIAL_SNAKE, INITIAL_DIRECTION } from './constants';
import { useInterval } from './hooks/useInterval';
import Board from './components/Board';
import Controls from './components/Controls';
import ThemeGenerator from './components/ThemeGenerator';
import { Trophy, Zap } from 'lucide-react';

const App: React.FC = () => {
  // Game State
  const [snake, setSnake] = useState<Coordinate[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Coordinate>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(Direction.UP);
  const [nextDirection, setNextDirection] = useState<Direction>(Direction.UP);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  // Theme State
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  // Load High Score
  useEffect(() => {
    const saved = localStorage.getItem('snakeHighScore');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snakeHighScore', score.toString());
    }
  }, [score, highScore]);

  // Generate random food not on snake
  const generateFood = useCallback((currentSnake: Coordinate[]): Coordinate => {
    let newFood: Coordinate;
    let isOnSnake = true;
    
    while (isOnSnake) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) return newFood;
    }
    return { x: 0, y: 0 }; // Should not reach here
  }, []);

  // Reset Game
  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setDirection(Direction.UP);
    setNextDirection(Direction.UP);
    setStatus(GameStatus.IDLE);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood(INITIAL_SNAKE));
  }, [generateFood]);

  // Game Loop
  const gameLoop = useCallback(() => {
    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      // Update actual direction from buffer
      setDirection(nextDirection);

      switch (nextDirection) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // Check Walls
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        setStatus(GameStatus.GAME_OVER);
        return prevSnake;
      }

      // Check Self Collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setStatus(GameStatus.GAME_OVER);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check Food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setSpeed(s => Math.max(s * 0.98, 50)); // Increase speed slightly
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop(); // Remove tail if not eating
      }

      return newSnake;
    });
  }, [food, nextDirection, generateFood]);

  // Interval Hook
  useInterval(
    gameLoop, 
    status === GameStatus.RUNNING ? speed : null
  );

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (status === GameStatus.IDLE && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        setStatus(GameStatus.RUNNING);
      }
      
      // Allow restarting with Space if Game Over
      if (status === GameStatus.GAME_OVER && e.key === ' ') {
          resetGame();
          return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction !== Direction.DOWN) setNextDirection(Direction.UP);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction !== Direction.UP) setNextDirection(Direction.DOWN);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction !== Direction.RIGHT) setNextDirection(Direction.LEFT);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction !== Direction.LEFT) setNextDirection(Direction.RIGHT);
          break;
        case ' ':
          if (status === GameStatus.RUNNING) setStatus(GameStatus.PAUSED);
          else if (status === GameStatus.PAUSED) setStatus(GameStatus.RUNNING);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, status, resetGame]);

  const handleMobileMove = (dir: Direction) => {
    if (status === GameStatus.IDLE) setStatus(GameStatus.RUNNING);
    
    // Prevent 180 degree turns
    const isOpposite = (
      (dir === Direction.UP && direction === Direction.DOWN) ||
      (dir === Direction.DOWN && direction === Direction.UP) ||
      (dir === Direction.LEFT && direction === Direction.RIGHT) ||
      (dir === Direction.RIGHT && direction === Direction.LEFT)
    );

    if (!isOpposite) {
      setNextDirection(dir);
    }
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 transition-colors duration-500"
      style={{ backgroundColor: theme.backgroundColor }}
    >
      {/* Header / Score Board */}
      <div className="w-full max-w-[500px] flex items-center justify-between mb-6 px-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: theme.textColor }}>
            {theme.name === 'Classic Dark' ? 'Retro Snake' : theme.name}
          </h1>
          <div className="flex items-center gap-1 opacity-70 text-sm" style={{ color: theme.textColor }}>
             <Zap className="w-4 h-4" />
             <span>Speed: {Math.round((200 - speed) / 1.5)}</span>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="text-right">
            <p className="text-xs uppercase opacity-60 font-semibold" style={{ color: theme.textColor }}>Score</p>
            <p className="text-2xl font-mono font-bold leading-none" style={{ color: theme.snakeColor }}>{score}</p>
          </div>
          <div className="text-right">
             <div className="flex items-center gap-1 justify-end opacity-60" style={{ color: theme.textColor }}>
               <Trophy className="w-3 h-3" />
               <p className="text-xs uppercase font-semibold">Best</p>
             </div>
            <p className="text-2xl font-mono font-bold leading-none" style={{ color: theme.foodColor }}>{highScore}</p>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <Board 
        snake={snake} 
        food={food} 
        theme={theme} 
        status={status}
      />

      {/* Controls & Generator */}
      <div className="mt-8 w-full flex flex-col items-center gap-6">
        <Controls 
          onMove={handleMobileMove}
          onStart={() => setStatus(GameStatus.RUNNING)}
          onPause={() => setStatus(GameStatus.PAUSED)}
          onReset={resetGame}
          status={status}
          theme={theme}
        />
        
        <ThemeGenerator 
          onThemeGenerated={setTheme}
          currentTheme={theme}
        />
      </div>
    </div>
  );
};

export default App;