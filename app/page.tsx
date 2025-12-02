'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Character from '@/components/Character';

export default function Home() {
  const router = useRouter();
  const [uveys, setUveys] = useState(-100);
  const [ahmet, setAhmet] = useState(1500);
  const [isHit, setIsHit] = useState(false);
  const [isPunching, setIsPunching] = useState(false);

  useEffect(() => {
    // Ekran genişliğini al
    const width = window.innerWidth;
    setAhmet(width + 100);
    
    const uveysFinal = width * 0.35;
    const ahmetFinal = width * 0.55;
    
    // Karakterleri yavaşça ortaya getir
    const moveInterval = setInterval(() => {
      setUveys((prev) => {
        if (prev < uveysFinal) return prev + 3;
        return prev;
      });
      setAhmet((prev) => {
        if (prev > ahmetFinal) return prev - 3;
        return prev;
      });
    }, 20);

    // 5 saniye sonra vuruşu başlat (karakterler buluşsun)
    const punchTimeout = setTimeout(() => {
      setIsPunching(true);
      
      // Vuruş animasyonundan sonra Ahmet'i yere düşür
      setTimeout(() => {
        setIsHit(true);
        
        // 1.5 saniye sonra yönlendir
        setTimeout(() => {
          router.push('/son');
        }, 1500);
      }, 500);
    }, 5000);

    return () => {
      clearInterval(moveInterval);
      clearTimeout(punchTimeout);
    };
  }, [router]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Zemini simüle eden çizgi (Chrome Dino tarzı) */}
      <div className="absolute bottom-16 left-0 right-0 h-0.5 bg-white/30"></div>
      
      {/* Zemin dokusu - pixel art tarzı */}
      <div className="absolute bottom-14 left-0 right-0 flex gap-8 justify-center opacity-20">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="w-1 h-1 bg-white"></div>
        ))}
      </div>

      {/* Üveys - soldan gelen (sağa bakıyor - Ahmet'e doğru) */}
      <Character name="Üveys" x={uveys} isPunching={isPunching} facingRight />

      {/* Ahmet - sağdan gelen (sola bakıyor - Üveys'e doğru) */}
      <Character name="Ahmet" x={ahmet} isHit={isHit} />

      {/* Pixel-art stil dekoratif elementler */}
      <div className="absolute top-6 left-6">
        <div className="text-white/30 font-mono text-xs tracking-widest">AHMUZ ARENA</div>
      </div>
      
    </div>
  );
}
