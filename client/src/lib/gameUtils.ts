import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Slot Logic Constants
export type SymbolType = 'cherry' | 'bell' | 'bar' | 'seven' | 'diamond' | 'wild' | 'bonus';

export const SYMBOLS: SymbolType[] = ['cherry', 'bell', 'bar', 'seven', 'diamond', 'wild', 'bonus'];

export const SYMBOL_VALUES: Record<SymbolType, number> = {
  cherry: 2,
  bell: 5,
  bar: 10,
  seven: 25,
  diamond: 50,
  wild: 0, // Wild substitutes, handles differently
  bonus: 0, // Triggers feature
};

// Payout multipliers for 3-of-a-kind (Wilds act as wildcards)
// Returns multiplier of the BET
export const calculateWin = (symbols: SymbolType[]): { winMultiplier: number; isBonus: boolean; winLines: number[] } => {
  const [s1, s2, s3] = symbols;
  let multiplier = 0;
  let isBonus = false;

  // Check for Bonus (3 Bonus symbols)
  // For simplicity, let's say 3 Bonus symbols anywhere is a bonus? 
  // Actually usually slots require them on a payline or scatters. 
  // Let's do 3 Bonus symbols = Bonus Round.
  const bonusCount = symbols.filter(s => s === 'bonus').length;
  if (bonusCount >= 3) {
    isBonus = true;
  }

  // Simple 1-line logic (Center line)
  // Wild logic: Wild matches anything.
  
  // Normalize symbols (Wild becomes the other symbol if present)
  // Examples: 
  // 7 - 7 - 7 -> 7 win
  // 7 - W - 7 -> 7 win
  // W - 7 - 7 -> 7 win
  // W - W - W -> Diamond win (highest) or specific Wild win
  
  let matchSymbol: SymbolType | null = null;
  
  // Determine the dominant symbol
  if (s1 !== 'wild' && s1 !== 'bonus') matchSymbol = s1;
  else if (s2 !== 'wild' && s2 !== 'bonus') matchSymbol = s2;
  else if (s3 !== 'wild' && s3 !== 'bonus') matchSymbol = s3;
  
  if (!matchSymbol) {
    // All wilds or bonuses
    if (s1 === 'wild' && s2 === 'wild' && s3 === 'wild') return { winMultiplier: 100, isBonus, winLines: [1] }; // Jackpot
    if (bonusCount === 3) return { winMultiplier: 0, isBonus: true, winLines: [] }; // Just bonus, no line win unless defined
    return { winMultiplier: 0, isBonus, winLines: [] };
  }

  // Check if all 3 match the dominant symbol (considering wilds)
  const isMatch = symbols.every(s => s === matchSymbol || s === 'wild');
  
  if (isMatch) {
    multiplier = SYMBOL_VALUES[matchSymbol];
    // Bonus for using Wilds? No, keeps simple.
  } else {
    // Check for "Any Bar" or "Any 7" if we had multiple types, but we don't.
    // Cherry special: 2 cherries? 1 cherry?
    // Let's add small payouts for cherries
    const cherryCount = symbols.filter(s => s === 'cherry' || s === 'wild').length;
    if (cherryCount === 2) multiplier = 1; // Small win back
    // 1 cherry usually pays something in old slots, let's skip for 3-reel simplicity unless we need RTP boost.
  }

  return { winMultiplier: multiplier, isBonus, winLines: multiplier > 0 ? [1] : [] };
};

// Weighted Random Generator
// Adjust weights to target ~90% RTP
const REEL_STRIP: SymbolType[] = [
  'cherry', 'cherry', 'cherry', 'cherry', 'cherry', 
  'bell', 'bell', 'bell', 'bell',
  'bar', 'bar', 'bar',
  'wild', 'wild', 
  'seven', 'seven',
  'bonus', 
  'diamond'
];

// This is a simplified strip. Real slots use virtual stops.
// We will pick a random symbol from this weighted list.
export const getRandomSymbol = (): SymbolType => {
  const randomIndex = Math.floor(Math.random() * REEL_STRIP.length);
  return REEL_STRIP[randomIndex];
};
