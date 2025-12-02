import { motion } from 'framer-motion';
import Image from 'next/image';

interface CharacterProps {
  name: string;
  x: number;
  isHit?: boolean;
  isPunching?: boolean;
  facingRight?: boolean;
}

export default function Character({ name, x, isHit = false, isPunching = false, facingRight = false }: CharacterProps) {
  return (
    <motion.div
      className="absolute bottom-24 flex flex-col items-center"
      initial={{ x }}
      animate={{ x }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {/* İsim etiketi - ayrı animasyon, dönmeyecek */}
      <motion.div 
        className="mb-1 px-2 py-0.5 bg-white/10 rounded border border-white/20"
        animate={{ opacity: isHit ? 0.3 : 1 }}
      >
        <span className="text-white text-xs font-mono tracking-wider">{name}</span>
      </motion.div>

      {/* Karakter ve efekt container */}
      <div className="relative">
        {/* Kovboy Karakter - PNG kullanarak */}
        <motion.div 
          className={facingRight ? '-scale-x-100' : ''}
          animate={{
            y: isHit ? 20 : 0,
            rotate: isHit ? 90 : 0,
            opacity: isHit ? 0.3 : 1,
          }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Image
            src="/cowboy.png"
            alt={name}
            width={80}
            height={100}
            className="object-contain"
            style={{ imageRendering: 'pixelated' }}
          />
        </motion.div>

        {/* Vuruş efekti - karakter dışında, yön bağımsız */}
        {isPunching && (
          <motion.div
            className={`absolute top-1/2 text-2xl ${facingRight ? 'right-[-30px]' : 'left-[-30px]'}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1.2 }}
            transition={{ duration: 0.2 }}
          >
            💥
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

