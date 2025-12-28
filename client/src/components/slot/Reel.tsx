import { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { SymbolType } from '@/lib/gameUtils';
import Seven from '@assets/generated_images/neon_red_number_7_slot_machine_symbol.png';
import Cherry from '@assets/generated_images/neon_red_cherries_slot_machine_symbol.png';
import Bell from '@assets/generated_images/neon_gold_bell_slot_machine_symbol.png';
import Diamond from '@assets/generated_images/neon_blue_diamond_slot_machine_symbol.png';
import Bar from '@assets/generated_images/neon_purple_bar_slot_machine_symbol.png';
import Wild from '@assets/generated_images/neon_multicolor_wild_slot_machine_symbol.png';
import Bonus from '@assets/generated_images/neon_gold_bonus_coin_slot_machine_symbol.png';

const IMAGES: Record<SymbolType, string> = {
  seven: Seven,
  cherry: Cherry,
  bell: Bell,
  diamond: Diamond,
  bar: Bar,
  wild: Wild,
  bonus: Bonus,
};

interface SlotSymbolProps {
  symbol: SymbolType;
  className?: string;
}

export function SlotSymbol({ symbol, className }: SlotSymbolProps) {
  return (
    <div className={`relative flex items-center justify-center w-full h-full p-2 ${className}`}>
      <img 
        src={IMAGES[symbol]} 
        alt={symbol} 
        className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]"
      />
    </div>
  );
}

interface ReelProps {
  symbol: SymbolType;
  spinning: boolean;
  stopDelay: number; // Delay before stopping in seconds
  onStop: () => void;
}

export function Reel({ symbol, spinning, stopDelay, onStop }: ReelProps) {
  const controls = useAnimation();
  const [displaySymbol, setDisplaySymbol] = useState(symbol);

  useEffect(() => {
    const spin = async () => {
      if (spinning) {
        // Continuous spin animation
        await controls.start({
          y: [0, 1000],
          transition: { 
            duration: 0.2, 
            repeat: Infinity, 
            ease: "linear" 
          }
        });
      } else {
        // Stop sequence
        await new Promise(resolve => setTimeout(resolve, stopDelay * 1000));
        
        // Snap to final symbol
        setDisplaySymbol(symbol);
        
        // Bounce effect for landing
        await controls.start({ y: [0, 50, 0] });
        controls.set({ y: 0 });
        
        onStop();
      }
    };

    spin();
  }, [spinning, symbol, stopDelay, controls, onStop]);

  return (
    <div className="relative w-full h-40 bg-black/50 border-x border-white/10 overflow-hidden flex flex-col items-center justify-center">
       {/* Background blurred symbols simulating speed */}
       {spinning && (
        <div className="absolute inset-0 flex flex-col items-center opacity-50 blur-sm animate-pulse z-0">
             <SlotSymbol symbol="seven" className="h-40" />
             <SlotSymbol symbol="bar" className="h-40" />
             <SlotSymbol symbol="cherry" className="h-40" />
        </div>
       )}

       {/* Actual Symbol */}
       <motion.div 
        animate={controls}
        className="w-full h-full flex items-center justify-center z-10"
       >
          <SlotSymbol symbol={displaySymbol} className="h-40" />
       </motion.div>
       
       {/* Shine overlay */}
       <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60 pointer-events-none z-10"></div>
    </div>
  );
}
