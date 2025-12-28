import { useState, useEffect, useCallback } from 'react';
import { Reel } from './Reel';
import { ControlPanel } from './ControlPanel';
import { SymbolType, getRandomSymbol, calculateWin } from '@/lib/gameUtils';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import Background from '@assets/generated_images/dark_abstract_neon_casino_background.png';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { User } from '@shared/schema';

export function SlotMachine() {
  const { data: user } = useQuery<User>({
    queryKey: ['/api/user'],
  });

  const [reels, setReels] = useState<SymbolType[]>(['seven', 'seven', 'seven']);
  const [spinning, setSpinning] = useState([false, false, false]);
  const [betLevel, setBetLevel] = useState(1);
  const [denomination, setDenomination] = useState(0.25);
  const [lastWin, setLastWin] = useState(0);
  const [isBonusActive, setIsBonusActive] = useState(false);
  const [bonusSpinsLeft, setBonusSpinsLeft] = useState(0);
  const [message, setMessage] = useState("GOOD LUCK!");

  const spinMutation = useMutation({
    mutationFn: async (bet: number) => {
      const res = await apiRequest("POST", "/api/spin", { userId: user?.id, bet });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/user'], (prev: User | undefined) => {
        if (!prev) return prev;
        return {
          ...prev,
          balance: data.newBalance
        };
      });
      
      const result = data.spin.result as SymbolType[];
      
      // Stop reels sequentially
      setTimeout(() => {
        setSpinning([false, true, true]);
        setReels(prev => [result[0], prev[1], prev[2]]);
      }, 1000);

      setTimeout(() => {
        setSpinning([false, false, true]);
        setReels(prev => [result[0], result[1], prev[2]]);
      }, 1500);

      setTimeout(() => {
        setSpinning([false, false, false]);
        setReels(result);
        handleWin(result, data.spin.win);
      }, 2000);
    }
  });

  const spinReels = useCallback(() => {
    const cost = betLevel * denomination;
    
    if (!user || (user.balance < cost && !isBonusActive)) {
      setMessage("INSUFFICIENT FUNDS");
      return;
    }

    setMessage(isBonusActive ? `FREE SPINS LEFT: ${bonusSpinsLeft - 1}` : "GOOD LUCK!");
    setLastWin(0);
    setSpinning([true, true, true]);

    spinMutation.mutate(isBonusActive ? 0 : cost);
  }, [user, betLevel, denomination, isBonusActive, bonusSpinsLeft]);

  const handleWin = (result: SymbolType[], winAmount: number) => {
    const { isBonus } = calculateWin(result);

    if (winAmount > 0) {
      setLastWin(winAmount);
      setMessage(`WIN $${winAmount.toFixed(2)}!`);
      
      if (winAmount > (betLevel * denomination) * 10) {
         confetti({
           particleCount: 100,
           spread: 70,
           origin: { y: 0.6 },
           colors: ['#FF00FF', '#00FFFF', '#FFD700']
         });
      }
    } else {
       if (!isBonus && !isBonusActive) setMessage("TRY AGAIN");
    }

    if (isBonus && !isBonusActive) {
      triggerBonus();
    } else if (isBonusActive && bonusSpinsLeft <= 1) {
      endBonus();
    } else if (isBonusActive && bonusSpinsLeft > 1) {
       setBonusSpinsLeft(prev => prev - 1);
       setTimeout(spinReels, 1000);
    }
  };

  const triggerBonus = () => {
    setIsBonusActive(true);
    setBonusSpinsLeft(10);
    setMessage("BONUS TRIGGERED! 10 FREE SPINS");
    confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.5 }
    });
    setTimeout(spinReels, 2000); // Start first free spin
  };

  const endBonus = () => {
    setIsBonusActive(false);
    setMessage("BONUS COMPLETE");
  };

  const handleMaxBet = () => {
    setBetLevel(100);
  };

  return (
    <div 
      className="h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-black"
      style={{
        backgroundImage: `url(${Background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay to darken bg */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />

      {/* Main Game Container */}
      <div className="relative z-10 w-full max-w-md flex flex-col h-full pt-4">
        
        {/* Header / Logo Area */}
        <div className="flex-shrink-0 flex items-center justify-center py-2">
           <div className="text-center">
             <h1 className="font-display text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-b from-primary to-purple-600 drop-shadow-[0_0_10px_rgba(255,0,255,0.5)] animate-pulse">
               NEON SLOTS
             </h1>
             <div className="text-accent font-display text-sm tracking-[0.5em] text-glow">777</div>
           </div>
        </div>

        {/* Message Bar */}
        <div className="mx-4 mb-2 flex-shrink-0 bg-black/80 border border-primary/30 rounded-full py-1 px-6 text-center shadow-[0_0_15px_rgba(0,0,0,0.8)]">
           <span className="text-white font-display text-base md:text-lg tracking-wide text-shadow-sm animate-[pulse_2s_infinite]">
             {message}
           </span>
        </div>

        {/* Reels Area */}
        <div className="mx-4 mb-4 flex-shrink-0 bg-gradient-to-b from-gray-900 to-black border-[4px] border-gray-800 rounded-2xl shadow-2xl overflow-hidden relative ring-2 ring-white/10">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
          
          <div className="flex gap-1 p-1 bg-black h-40">
            <div className="flex-1"><Reel symbol={reels[0]} spinning={spinning[0]} stopDelay={0} onStop={() => {}} /></div>
            <div className="flex-1"><Reel symbol={reels[1]} spinning={spinning[1]} stopDelay={0.5} onStop={() => {}} /></div>
            <div className="flex-1"><Reel symbol={reels[2]} spinning={spinning[2]} stopDelay={1.0} onStop={() => {}} /></div>
          </div>

          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-500/30 -translate-y-1/2 pointer-events-none z-20 mix-blend-screen" />
        </div>

        {/* Bonus Overlay */}
        <AnimatePresence>
          {isBonusActive && (
            <motion.div 
               initial={{ opacity: 0, scale: 0.8 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.8 }}
               className="absolute top-16 left-0 right-0 z-50 flex justify-center pointer-events-none"
            >
               <div className="bg-accent/90 text-black font-black px-6 py-1 rounded-full border-2 border-white shadow-[0_0_30px_var(--color-accent)] transform -rotate-3 text-sm">
                 BONUS MODE: {bonusSpinsLeft} SPINS
               </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        <div className="flex-shrink-0 mt-auto pb-4">
          <ControlPanel 
            balance={user?.balance ?? 0}
            betLevel={betLevel}
            denomination={denomination}
            onDenomChange={setDenomination}
            onBetChange={setBetLevel}
            onSpin={spinReels}
            onMaxBet={handleMaxBet}
            disabled={spinning.some(s => s) || spinMutation.isPending || (isBonusActive && bonusSpinsLeft > 0 && bonusSpinsLeft < 10)}
          />
        </div>

      </div>
    </div>
  );
}
