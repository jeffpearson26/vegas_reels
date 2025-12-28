import { Button } from "@/components/ui/button";
import { Minus, Plus, Play, Coins } from "lucide-react";

interface ControlPanelProps {
  balance: number;
  betLevel: number;
  denomination: number;
  onDenomChange: (val: number) => void;
  onBetChange: (val: number) => void;
  onSpin: () => void;
  onMaxBet: () => void;
  disabled: boolean;
  autoPlay?: boolean;
}

export function ControlPanel({ 
  balance, 
  betLevel, 
  denomination, 
  onDenomChange, 
  onBetChange, 
  onSpin, 
  onMaxBet,
  disabled 
}: ControlPanelProps) {
  const totalBet = denomination * betLevel;
  
  const denoms = [0.01, 0.05, 0.25, 1.00];

  return (
    <div className="w-full bg-card/90 border-t-2 border-primary/50 p-3 backdrop-blur-md rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
      
      {/* Displays */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-black/60 border border-accent/30 rounded-lg p-1.5 text-center box-glow-accent">
          <div className="text-[9px] text-accent uppercase tracking-wider font-bold">Balance</div>
          <div className="text-lg md:text-xl font-display text-white truncate">
            ${balance.toFixed(2)}
          </div>
        </div>
        
        <div className="bg-black/60 border border-primary/30 rounded-lg p-1.5 text-center">
          <div className="text-[9px] text-primary uppercase tracking-wider font-bold">Total Bet</div>
          <div className="text-lg md:text-xl font-display text-white">
            ${totalBet.toFixed(2)}
          </div>
        </div>

        <div className="bg-black/60 border border-secondary/30 rounded-lg p-1.5 text-center">
           <div className="text-[9px] text-secondary uppercase tracking-wider font-bold">Win</div>
           <div className="text-lg md:text-xl font-display text-secondary animate-pulse">
             ---
           </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3">
        
        {/* Denom & Bet Level Row */}
        <div className="flex justify-between items-center gap-1">
          
          {/* Denom Selector */}
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[9px] text-muted-foreground uppercase">Denom</span>
            <div className="flex bg-black/40 rounded-full p-0.5 border border-white/10">
              {denoms.map((d) => (
                <button
                  key={d}
                  onClick={() => onDenomChange(d)}
                  disabled={disabled}
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-all
                    ${denomination === d 
                      ? 'bg-primary text-white shadow-[0_0_8px_var(--color-primary)] scale-105' 
                      : 'text-muted-foreground hover:text-white hover:bg-white/10'}
                  `}
                >
                  {d >= 1 ? `$${d}` : `${d*100}¢`}
                </button>
              ))}
            </div>
          </div>

          {/* Bet Level */}
          <div className="flex flex-col items-center gap-0.5">
             <span className="text-[9px] text-muted-foreground uppercase">Bet Level</span>
             <div className="flex items-center bg-black/40 rounded-full border border-white/10 px-1.5 py-0.5 gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 rounded-full text-white hover:bg-white/20"
                  onClick={() => onBetChange(Math.max(1, betLevel - 1))}
                  disabled={disabled || betLevel <= 1}
                >
                  <Minus size={14} />
                </Button>
                <span className="font-display text-lg w-3 text-center text-secondary">{betLevel}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 rounded-full text-white hover:bg-white/20"
                  onClick={() => onBetChange(Math.min(100, betLevel + 1))}
                  disabled={disabled || betLevel >= 100}
                >
                  <Plus size={14} />
                </Button>
             </div>
          </div>

        </div>

        {/* Big Spin Button Row */}
        <div className="flex items-center gap-3 mt-1">
          <Button 
            variant="outline" 
            className="flex-1 border-accent/50 text-accent hover:bg-accent/20 hover:text-accent h-12 uppercase text-xs font-bold tracking-widest"
            onClick={onMaxBet}
            disabled={disabled}
          >
            Max Bet
          </Button>
          
          <Button 
            className="flex-[2] h-16 rounded-xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/80 hover:to-purple-600/80 text-white text-xl font-display uppercase tracking-widest shadow-[0_0_20px_rgba(219,39,119,0.6)] border-2 border-white/20 relative overflow-hidden group disabled:opacity-50 disabled:shadow-none transition-all active:scale-95"
            onClick={onSpin}
            disabled={disabled}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
               {disabled ? '...' : 'SPIN'}
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite] skew-x-12" />
          </Button>
        </div>

      </div>
    </div>
  );
}
