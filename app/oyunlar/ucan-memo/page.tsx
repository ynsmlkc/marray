'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const GRAVITY = 0.5;
const JUMP_FORCE = -9;
const PIPE_WIDTH = 70;
const PIPE_GAP = 160;
const PIPE_SPEED = 4;
const GAME_WIDTH = 700;
const GAME_HEIGHT = 500;
const MEMO_SIZE = 55;

interface Pipe {
  x: number;
  topHeight: number;
  passed: boolean;
}

export default function UcanMemoPage() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [memoY, setMemoY] = useState(GAME_HEIGHT / 2);
  const [memoVelocity, setMemoVelocity] = useState(0);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const gameRef = useRef<HTMLDivElement>(null);

  // Oyunu başlat
  const startGame = useCallback(() => {
    setGameState('playing');
    setMemoY(GAME_HEIGHT / 2);
    setMemoVelocity(0);
    setPipes([]);
    setScore(0);
  }, []);

  // Zıpla
  const jump = useCallback(() => {
    if (gameState === 'idle') {
      startGame();
    }
    if (gameState === 'playing') {
      setMemoVelocity(JUMP_FORCE);
    }
  }, [gameState, startGame]);

  // Klavye ve tıklama kontrolü
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jump]);

  // Oyun döngüsü
  useEffect(() => {
    if (gameState !== 'playing') return;

    const gameLoop = setInterval(() => {
      // Memo'yu güncelle (yerçekimi)
      setMemoY((prev) => {
        const newY = prev + memoVelocity;
        return Math.max(0, Math.min(GAME_HEIGHT - MEMO_SIZE, newY));
      });
      setMemoVelocity((prev) => prev + GRAVITY);

      // Boruları güncelle
      setPipes((prevPipes) => {
        let newPipes = prevPipes
          .map((pipe) => ({ ...pipe, x: pipe.x - PIPE_SPEED }))
          .filter((pipe) => pipe.x > -PIPE_WIDTH);

        // Yeni boru ekle
        if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < GAME_WIDTH - 200) {
          const topHeight = Math.random() * (GAME_HEIGHT - PIPE_GAP - 100) + 50;
          newPipes.push({ x: GAME_WIDTH, topHeight, passed: false });
        }

        return newPipes;
      });
    }, 1000 / 60);

    return () => clearInterval(gameLoop);
  }, [gameState, memoVelocity]);

  // Çarpışma kontrolü ve skor
  useEffect(() => {
    if (gameState !== 'playing') return;

    // Zemin/tavan çarpışması
    if (memoY <= 0 || memoY >= GAME_HEIGHT - MEMO_SIZE) {
      setGameState('ended');
      setHighScore((prev) => Math.max(prev, score));
      return;
    }

    // Boru çarpışması
    const memoLeft = GAME_WIDTH / 4;
    const memoRight = memoLeft + MEMO_SIZE;
    const memoTop = memoY;
    const memoBottom = memoY + MEMO_SIZE;

    for (const pipe of pipes) {
      const pipeLeft = pipe.x;
      const pipeRight = pipe.x + PIPE_WIDTH;

      // Yatay çakışma var mı?
      if (memoRight > pipeLeft && memoLeft < pipeRight) {
        // Üst boruya çarpma
        if (memoTop < pipe.topHeight) {
          setGameState('ended');
          setHighScore((prev) => Math.max(prev, score));
          return;
        }
        // Alt boruya çarpma
        if (memoBottom > pipe.topHeight + PIPE_GAP) {
          setGameState('ended');
          setHighScore((prev) => Math.max(prev, score));
          return;
        }
      }

      // Skor güncelle
      if (!pipe.passed && pipe.x + PIPE_WIDTH < memoLeft) {
        pipe.passed = true;
        setScore((prev) => prev + 1);
      }
    }
  }, [gameState, memoY, pipes, score]);

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-b from-slate-950 via-sky-950 to-slate-950 flex flex-col items-center justify-center overflow-hidden py-8 px-4">
      {/* Yıldızlar */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 23) % 100}%`,
              opacity: 0.3 + (i % 5) * 0.1,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-4">
        {/* Başlık */}
        <motion.div
          className="text-center mb-2"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <h1 className="text-3xl md:text-4xl font-mono font-bold text-sky-400 tracking-wider">
             Uçan Kuş Memo
          </h1>
          
          {/* Skor */}
          <div className="flex justify-center gap-4 mt-3">
            <div className="px-4 py-1 bg-sky-900/50 rounded-lg border border-sky-600/30">
              <span className="font-mono text-sky-300 text-sm">Skor: {score}</span>
            </div>
            <div className="px-4 py-1 bg-sky-900/50 rounded-lg border border-sky-600/30">
              <span className="font-mono text-sky-300 text-sm">En Yüksek: {highScore}</span>
            </div>
          </div>
        </motion.div>

        {/* Oyun Alanı */}
        <motion.div
          ref={gameRef}
          className="relative bg-gradient-to-b from-sky-900/50 to-slate-900/80 rounded-2xl border-2 border-sky-700/30 shadow-2xl cursor-pointer overflow-hidden"
          style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          onClick={jump}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* Arka plan bulutları */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-20 left-10 text-4xl">☁️</div>
            <div className="absolute top-40 right-20 text-3xl">☁️</div>
            <div className="absolute top-60 left-1/2 text-2xl">☁️</div>
          </div>

          {/* Borular */}
          {pipes.map((pipe, index) => (
            <div key={index}>
              {/* Üst boru */}
              <div
                className="absolute bg-gradient-to-b from-emerald-600 to-emerald-800 border-2 border-emerald-500 rounded-b-lg"
                style={{
                  left: pipe.x,
                  top: 0,
                  width: PIPE_WIDTH,
                  height: pipe.topHeight,
                }}
              >
                {/* Boru kapağı */}
                <div className="absolute -bottom-0 -left-1 w-[calc(100%+8px)] h-6 bg-emerald-500 border-2 border-emerald-400 rounded-md" />
              </div>
              
              {/* Alt boru */}
              <div
                className="absolute bg-gradient-to-t from-emerald-600 to-emerald-800 border-2 border-emerald-500 rounded-t-lg"
                style={{
                  left: pipe.x,
                  top: pipe.topHeight + PIPE_GAP,
                  width: PIPE_WIDTH,
                  height: GAME_HEIGHT - pipe.topHeight - PIPE_GAP,
                }}
              >
                {/* Boru kapağı */}
                <div className="absolute -top-0 -left-1 w-[calc(100%+8px)] h-6 bg-emerald-500 border-2 border-emerald-400 rounded-md" />
              </div>
            </div>
          ))}

          {/* Memo */}
          <motion.div
            className="absolute"
            style={{
              left: GAME_WIDTH / 4,
              top: memoY,
              width: MEMO_SIZE,
              height: MEMO_SIZE,
            }}
            animate={{
              rotate: Math.min(Math.max(memoVelocity * 3, -30), 90),
            }}
            transition={{ duration: 0.1 }}
          >
            <Image
              src="/memo.png"
              alt="Memo"
              width={MEMO_SIZE}
              height={MEMO_SIZE}
              className="object-contain"
              style={{ imageRendering: 'auto' }}
            />
          </motion.div>

          {/* Zemin */}
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-800 via-amber-700 to-amber-800" />

          {/* Oyun Durumu Overlay */}
          <AnimatePresence>
            {gameState === 'idle' && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Image
                    src="/memo.png"
                    alt="Memo"
                    width={80}
                    height={80}
                    className="mb-4"
                  />
                </motion.div>
                <p className="font-mono text-sky-300 text-lg mb-2">Tıkla veya Space&apos;e bas!</p>
                <p className="font-mono text-sky-200/50 text-sm">Boruların arasından geç</p>
              </motion.div>
            )}

            {gameState === 'ended' && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h2 className="text-3xl font-mono font-bold text-red-400 mb-4">
                  Oyun Bitti!
                </h2>
                <p className="font-mono text-sky-200 text-xl mb-2">
                  Skor: <span className="text-sky-400 font-bold">{score}</span>
                </p>
                <p className="font-mono text-sky-200/50 text-sm mb-6">
                  En Yüksek: {highScore}
                </p>
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    startGame();
                  }}
                  className="px-6 py-3 bg-sky-600 text-white font-mono font-bold rounded-lg hover:bg-sky-500 transition-all"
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
        <p className="font-mono text-sky-200/40 text-xs mt-2">
          Space / Tıkla = Zıpla
        </p>

        {/* Geri dön butonu */}
        <Link href="/son">
          <motion.button
            className="mt-2 px-6 py-2 bg-slate-800 text-sky-400 font-mono text-sm rounded-lg border border-sky-600/30 hover:bg-slate-700 transition-all"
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
