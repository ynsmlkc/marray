'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const GAME_DURATION = 30; // 30 saniye
const HOLES_COUNT = 9; // 3x3 grid

// Sabit pozisyonlar - hydration hatası önlemek için
const STAR_POSITIONS = [
  { left: 5, top: 10 },
  { left: 15, top: 80 },
  { left: 25, top: 30 },
  { left: 35, top: 60 },
  { left: 45, top: 15 },
  { left: 55, top: 85 },
  { left: 65, top: 40 },
  { left: 75, top: 70 },
  { left: 85, top: 20 },
  { left: 95, top: 50 },
  { left: 10, top: 45 },
  { left: 30, top: 90 },
  { left: 50, top: 5 },
  { left: 70, top: 55 },
  { left: 90, top: 75 },
];

export default function MadenciAhmetPage() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [activeHole, setActiveHole] = useState<number | null>(null);
  const [hitHole, setHitHole] = useState<number | null>(null);
  const [highScore, setHighScore] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Client-side mount kontrolü
  useEffect(() => {
    setMounted(true);
  }, []);

  // Oyunu başlat
  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setActiveHole(null);
  };

  // Ahmet'e tıklandığında
  const handleWhack = useCallback((holeIndex: number) => {
    if (gameState !== 'playing') return;
    
    if (holeIndex === activeHole) {
      setScore((prev) => prev + 1);
      setHitHole(holeIndex);
      setActiveHole(null);
      
      // Hit efektini kaldır
      setTimeout(() => setHitHole(null), 200);
    }
  }, [activeHole, gameState]);

  // Zamanlayıcı
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameState('ended');
          setHighScore((hs) => Math.max(hs, score));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, score]);

  // Ahmet'i rastgele delikten çıkar
  useEffect(() => {
    if (gameState !== 'playing') return;

    const showAhmet = () => {
      const randomHole = Math.floor(Math.random() * HOLES_COUNT);
      setActiveHole(randomHole);

      // Ahmet'i gizle (hız skora göre artar)
      const hideDelay = Math.max(600, 1200 - score * 30);
      setTimeout(() => {
        setActiveHole((current) => (current === randomHole ? null : current));
      }, hideDelay);
    };

    // İlk Ahmet'i göster
    showAhmet();

    // Periyodik olarak Ahmet'i göster
    const interval = setInterval(() => {
      showAhmet();
    }, Math.max(800, 1500 - score * 20));

    return () => clearInterval(interval);
  }, [gameState, score]);

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-b from-stone-950 via-amber-950 to-stone-950 flex flex-col items-center justify-center overflow-hidden py-8 px-4">
      {/* Arka plan efekti - yeraltı dokusu */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(139, 69, 19, 0.1) 40px, rgba(139, 69, 19, 0.1) 41px),
                           repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(139, 69, 19, 0.1) 40px, rgba(139, 69, 19, 0.1) 41px)`
        }}></div>
      </div>

      {/* Parıldayan taşlar */}
      {mounted && STAR_POSITIONS.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-amber-400 rounded-full"
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`,
          }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 2 + (i % 3),
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}

      <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-lg">
        {/* Başlık */}
        <motion.div
          className="text-center"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <h1 className="text-3xl md:text-4xl font-mono font-bold text-amber-400 tracking-wider mb-2">
            ⛏️ Ahmet&apos;i Yakala!
          </h1>
          
          {/* Skor ve Süre */}
          <div className="flex justify-center gap-6 mt-4">
            <div className="px-4 py-2 bg-amber-900/50 rounded-lg border border-amber-600/30">
              <span className="font-mono text-amber-300">Skor: {score}</span>
            </div>
            <div className={`px-4 py-2 rounded-lg border ${timeLeft <= 5 ? 'bg-red-900/50 border-red-500/50' : 'bg-amber-900/50 border-amber-600/30'}`}>
              <span className={`font-mono ${timeLeft <= 5 ? 'text-red-400' : 'text-amber-300'}`}>
                Süre: {timeLeft}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Oyun Alanı */}
        <motion.div
          className="relative bg-stone-900/80 rounded-2xl p-6 border-2 border-amber-800/30 shadow-2xl"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* 3x3 Grid */}
          <div className="grid grid-cols-3 gap-4">
            {[...Array(HOLES_COUNT)].map((_, index) => (
              <motion.div
                key={index}
                className="relative w-24 h-24 md:w-28 md:h-28 cursor-pointer overflow-hidden"
                onClick={() => handleWhack(index)}
                whileTap={{ scale: 0.95 }}
              >
                {/* Ahmet - arka planda */}
                <AnimatePresence>
                  {activeHole === index && (
                    <motion.div
                      className="absolute bottom-8 left-1/2 -translate-x-1/2 z-0"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <div className="relative">
                        <Image
                          src="/ahmet.png"
                          alt="Ahmet"
                          width={55}
                          height={55}
                          className="object-cover"
                          style={{ 
                            imageRendering: 'auto',
                            transform: 'rotate(35deg)'
                          }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Delik */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-6 bg-stone-800 rounded-[100%] border-2 border-stone-700 z-10"></div>
                
                {/* Toprak yığını - ön planda */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-16 h-5 bg-gradient-to-t from-amber-900 to-amber-800 rounded-t-full z-20"></div>

                {/* Hit efekti */}
                <AnimatePresence>
                  {hitHole === index && (
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center"
                      initial={{ scale: 0, opacity: 1 }}
                      animate={{ scale: 2, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="text-4xl">💥</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Oyun Durumu */}
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="start"
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <p className="font-mono text-amber-200/60 text-center text-sm">
                Deliklerden çıkan Ahmet&apos;lere tıkla!
              </p>
              <motion.button
                onClick={startGame}
                className="px-8 py-4 bg-amber-600 text-black font-mono font-bold text-lg rounded-xl hover:bg-amber-500 transition-all shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🎮 Oyuna Başla!
              </motion.button>
            </motion.div>
          )}

          {gameState === 'ended' && (
            <motion.div
              key="end"
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center bg-stone-900/80 rounded-xl p-6 border border-amber-600/30">
                <h2 className="text-2xl font-mono font-bold text-amber-400 mb-2">
                  Süre Doldu!
                </h2>
                <p className="font-mono text-amber-200 text-xl mb-1">
                  Skorun: <span className="text-amber-400 font-bold">{score}</span>
                </p>
                <p className="font-mono text-amber-200/50 text-sm">
                  En Yüksek: {highScore}
                </p>
              </div>
              
              <div className="flex gap-4">
                <motion.button
                  onClick={startGame}
                  className="px-6 py-3 bg-amber-600 text-black font-mono font-bold rounded-lg hover:bg-amber-500 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🔄 Tekrar Oyna
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Geri dön butonu */}
        <Link href="/son">
          <motion.button
            className="mt-4 px-6 py-2 bg-stone-800 text-amber-400 font-mono text-sm rounded-lg border border-amber-600/30 hover:bg-stone-700 transition-all"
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
