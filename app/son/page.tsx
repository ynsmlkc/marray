'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const games = [
  {
    id: 'madenci-ahmet',
    title: 'Madenci Ahmet',
    description: 'Ahmetle madencilik!',
    icon: '⛏️',
    color: 'from-amber-600 to-amber-900',
    href: '/oyunlar/madenci-ahmet',
  },
  {
    id: 'ucan-memo',
    title: 'Uçan Memo',
    description: 'Memeti hoplat!',
    icon: '🦅',
    color: 'from-sky-500 to-blue-800',
    href: '/oyunlar/ucan-memo',
  },
  {
    id: 'yilan-ahmet',
    title: 'Yılan Ahmet',
    description: 'Yılansss Ahmuz!',
    icon: '🐍',
    color: 'from-green-500 to-emerald-900',
    href: '/oyunlar/yilan-ahmet',
  },
];

export default function MarrayGamesPage() {
  return (
    <div className="relative w-full min-h-screen bg-black flex flex-col items-center justify-center py-16 px-4">
      {/* Arka plan efekti */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.03)_0%,_transparent_70%)]"></div>
      
      {/* Ana içerik */}
      <motion.div
        className="flex flex-col items-center gap-12 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo / Başlık */}
        <motion.div
          className="text-center pt-4"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
        >
          <h1 className="text-5xl md:text-7xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 tracking-wider mb-4 leading-tight">
            MARRAY
          </h1>
          <p className="text-xl md:text-2xl font-mono text-white/40 tracking-[0.3em]">
            OYUNLARI
          </p>
        </motion.div>

        {/* Oyun Kartları */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 + index * 0.15 }}
            >
              <Link href={game.href}>
                <motion.div
                  className={`relative group cursor-pointer rounded-xl overflow-hidden border-2 border-white/10 hover:border-white/30 transition-all duration-300`}
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Kart arka planı */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-20 group-hover:opacity-40 transition-opacity`}></div>
                  
                  {/* Kart içeriği */}
                  <div className="relative p-8 flex flex-col items-center gap-4">
                    {/* İkon */}
                    <motion.div
                      className="text-6xl"
                      whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {game.icon}
                    </motion.div>
                    
                    {/* Başlık */}
                    <h2 className="text-xl font-mono font-bold text-white tracking-wide">
                      {game.title}
                    </h2>
                    
                    {/* Açıklama */}
                    <p className="text-sm font-mono text-white/50 text-center">
                      {game.description}
                    </p>
                    
                    {/* Oyna butonu */}
                    <motion.div
                      className="mt-2 px-6 py-2 bg-white/10 rounded-full border border-white/20 font-mono text-sm text-white/70 group-hover:bg-white/20 group-hover:text-white transition-all"
                      whileHover={{ scale: 1.05 }}
                    >
                      OYNA →
                    </motion.div>
                  </div>
                  
                  {/* Hover efekti */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Alt bilgi */}
        <motion.div
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="font-mono text-white/20 text-xs tracking-wider">
            © 2025 MARRAY GAMES
          </p>
        </motion.div>
      </motion.div>

      {/* Köşe süslemeleri */}
      <div className="absolute top-0 left-0 w-24 h-24 border-l-2 border-t-2 border-white/5"></div>
      <div className="absolute top-0 right-0 w-24 h-24 border-r-2 border-t-2 border-white/5"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 border-l-2 border-b-2 border-white/5"></div>
      <div className="absolute bottom-0 right-0 w-24 h-24 border-r-2 border-b-2 border-white/5"></div>
      
      {/* Pixel art zemin dekorasyonu */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3 opacity-20">
        {[...Array(15)].map((_, i) => (
          <div key={i} className="w-1 h-1 bg-white"></div>
        ))}
      </div>
    </div>
  );
}
