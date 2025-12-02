'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const GRID_SIZE = 14;
const CELL_SIZE = 35;
const INITIAL_SPEED = 200;
const HEAD_SIZE = 50;

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

export default function YilanAhmetPage() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [snake, setSnake] = useState<Position[]>([{ x: 6, y: 7 }]);
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [food, setFood] = useState<Position>({ x: 9, y: 7 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  // Rastgele yemek pozisyonu
  const generateFood = useCallback((currentSnake: Position[]): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  // Oyunu başlat
  const startGame = useCallback(() => {
    const initialSnake = [{ x: 6, y: 7 }];
    setSnake(initialSnake);
    setDirection('RIGHT');
    setFood(generateFood(initialSnake));
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setGameState('playing');
  }, [generateFood]);

  // Klavye kontrolü
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState === 'idle' && (e.code === 'Space' || e.code.startsWith('Arrow'))) {
        startGame();
        return;
      }

      if (gameState !== 'playing') return;

      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          if (direction !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
        case 'KeyS':
          if (direction !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'KeyA':
          if (direction !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'KeyD':
          if (direction !== 'LEFT') setDirection('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, direction, startGame]);

  // Oyun döngüsü
  useEffect(() => {
    if (gameState !== 'playing') return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        switch (direction) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Duvar çarpışması
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setGameState('ended');
          setHighScore(prev => Math.max(prev, score));
          return prevSnake;
        }

        // Kendine çarpma
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameState('ended');
          setHighScore(prev => Math.max(prev, score));
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Yemek yeme
        if (head.x === food.x && head.y === food.y) {
          setScore(prev => prev + 1);
          setFood(generateFood(newSnake));
          // Hızlan
          setSpeed(prev => Math.max(50, prev - 5));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [gameState, direction, food, score, speed, generateFood]);

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-b from-emerald-950 via-green-950 to-slate-950 flex flex-col items-center justify-center overflow-hidden py-8 px-4">
      {/* Arka plan yaprakları */}
      <div className="absolute inset-0 opacity-10">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute text-2xl"
            style={{
              left: `${(i * 47) % 100}%`,
              top: `${(i * 31) % 100}%`,
              transform: `rotate(${i * 45}deg)`,
            }}
          >
            🌿
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-4">
        {/* Başlık */}
        <motion.div
          className="text-center mb-2"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <h1 className="text-3xl md:text-4xl font-mono font-bold text-green-400 tracking-wider">
            🐍 Yılan Ahmet
          </h1>
          
          {/* Skor */}
          <div className="flex justify-center gap-4 mt-3">
            <div className="px-4 py-1 bg-green-900/50 rounded-lg border border-green-600/30">
              <span className="font-mono text-green-300 text-sm">🍌 Muz: {score}</span>
            </div>
            <div className="px-4 py-1 bg-green-900/50 rounded-lg border border-green-600/30">
              <span className="font-mono text-green-300 text-sm">🏆 En Yüksek: {highScore}</span>
            </div>
          </div>
        </motion.div>

        {/* Oyun Alanı */}
        <motion.div
          className="relative bg-gradient-to-br from-green-900/40 to-emerald-950/60 rounded-xl border-2 border-green-700/40 shadow-2xl"
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
          }}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* Grid çizgileri */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(34, 197, 94, 0.3) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(34, 197, 94, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
            }}
          />

          {/* Yılan Gövdesi - SVG ile tek parça */}
          {snake.length > 1 && (
            <svg
              className="absolute inset-0 pointer-events-none"
              width={GRID_SIZE * CELL_SIZE}
              height={GRID_SIZE * CELL_SIZE}
            >
              <defs>
                <linearGradient id="snakeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#15803d" />
                </linearGradient>
              </defs>
              {/* Yılan gövdesi - yumuşak çizgi */}
              <path
                d={snake.slice(1).reduce((path, segment, index) => {
                  const x = segment.x * CELL_SIZE + CELL_SIZE / 2;
                  const y = segment.y * CELL_SIZE + CELL_SIZE / 2;
                  if (index === 0) {
                    // İlk segment (kafadan sonraki)
                    const headX = snake[0].x * CELL_SIZE + CELL_SIZE / 2;
                    const headY = snake[0].y * CELL_SIZE + CELL_SIZE / 2;
                    return `M ${headX} ${headY} L ${x} ${y}`;
                  }
                  return `${path} L ${x} ${y}`;
                }, '')}
                stroke="url(#snakeGradient)"
                strokeWidth={CELL_SIZE - 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity={0.9}
              />
              {/* Yılan gövdesi iç çizgi - derinlik efekti */}
              <path
                d={snake.slice(1).reduce((path, segment, index) => {
                  const x = segment.x * CELL_SIZE + CELL_SIZE / 2;
                  const y = segment.y * CELL_SIZE + CELL_SIZE / 2;
                  if (index === 0) {
                    const headX = snake[0].x * CELL_SIZE + CELL_SIZE / 2;
                    const headY = snake[0].y * CELL_SIZE + CELL_SIZE / 2;
                    return `M ${headX} ${headY} L ${x} ${y}`;
                  }
                  return `${path} L ${x} ${y}`;
                }, '')}
                stroke="#4ade80"
                strokeWidth={CELL_SIZE - 12}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity={0.5}
              />
            </svg>
          )}

          {/* Yılan Kafası - Ahmet */}
          <motion.div
            className="absolute z-10"
            style={{
              left: snake[0].x * CELL_SIZE + CELL_SIZE / 2 - HEAD_SIZE / 2,
              top: snake[0].y * CELL_SIZE + CELL_SIZE / 2 - HEAD_SIZE / 2,
              width: HEAD_SIZE,
              height: HEAD_SIZE,
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.1 }}
          >
            <Image
              src="/ahmet.png"
              alt="Ahmet"
              width={HEAD_SIZE}
              height={HEAD_SIZE}
              className="object-cover"
              style={{
                imageRendering: 'auto',
                transform: `rotate(35deg) ${
                  direction === 'LEFT' ? 'scaleX(-1)' : 
                  direction === 'UP' ? 'rotate(-90deg)' :
                  direction === 'DOWN' ? 'rotate(90deg)' : ''
                }`
              }}
            />
          </motion.div>

          {/* Muz (Yemek) */}
          <motion.div
            className="absolute flex items-center justify-center text-2xl"
            style={{
              left: food.x * CELL_SIZE,
              top: food.y * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
            }}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500 }}
          >
            🍌
          </motion.div>

          {/* Oyun Durumu Overlay */}
          <AnimatePresence>
            {gameState === 'idle' && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="text-6xl mb-4">🐍</div>
                <p className="font-mono text-green-300 text-lg mb-2">Yön tuşları ile oyna!</p>
                <p className="font-mono text-green-200/50 text-sm mb-4">↑ ↓ ← → veya W A S D</p>
                <motion.button
                  onClick={startGame}
                  className="px-6 py-3 bg-green-600 text-white font-mono font-bold rounded-lg hover:bg-green-500 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🎮 Başla!
                </motion.button>
              </motion.div>
            )}

            {gameState === 'ended' && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm rounded-xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h2 className="text-3xl font-mono font-bold text-red-400 mb-4">
                  Oyun Bitti!
                </h2>
                <p className="font-mono text-green-200 text-xl mb-2">
                  🍌 Toplanan Muz: <span className="text-yellow-400 font-bold">{score}</span>
                </p>
                <p className="font-mono text-green-200/50 text-sm mb-6">
                  🏆 En Yüksek: {highScore}
                </p>
                <motion.button
                  onClick={startGame}
                  className="px-6 py-3 bg-green-600 text-white font-mono font-bold rounded-lg hover:bg-green-500 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🔄 Tekrar Oyna
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Kontrol bilgisi */}
        <p className="font-mono text-green-200/40 text-xs mt-2">
          Yön tuşları: ↑ ↓ ← → veya W A S D
        </p>

        {/* Geri dön butonu */}
        <Link href="/son">
          <motion.button
            className="mt-2 px-6 py-2 bg-slate-800 text-green-400 font-mono text-sm rounded-lg border border-green-600/30 hover:bg-slate-700 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            ← Oyunlara Dön
          </motion.button>
        </Link>
      </div>
    </div>
  );
}
