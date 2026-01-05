import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, Lock, Star, Trophy } from 'lucide-react';
import { Text } from '../../atoms/Text';
import { LOYALTY_TIERS, UserProfile } from '../../../types';
import { useFocusTrap } from '../../../hooks/useFocusTrap';

interface LevelModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
}

export const LevelModal: React.FC<LevelModalProps> = ({ isOpen, onClose, profile }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(modalRef, isOpen);

  if (!isOpen) return null;

  // Calculate global progress
  const currentTier = LOYALTY_TIERS.find(t => t.level === profile.level) || LOYALTY_TIERS[0];
  const nextTier = LOYALTY_TIERS.find(t => t.level === profile.level + 1);
  
  // Progress bar logic
  let progressPercent = 100;
  let xpNeeded = 0;
  
  if (nextTier) {
    const range = nextTier.minXp - currentTier.minXp;
    const current = profile.xp - currentTier.minXp;
    progressPercent = Math.min(100, Math.max(0, (current / range) * 100));
    xpNeeded = nextTier.minXp - profile.xp;
  }

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      
      <div 
        ref={modalRef} 
        className="relative bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl animate-scale-up flex flex-col max-h-[85vh] border border-white/20"
        role="dialog"
        aria-modal="true"
      >
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white relative shrink-0">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors text-white"
          >
            <X size={20} />
          </button>

          <div className="flex items-center gap-3 mb-2">
             <Trophy className="text-yellow-300" size={24} />
             <Text variant="label" className="text-white/80">Loyalty Program</Text>
          </div>
          
          <div className="flex justify-between items-end mb-6">
             <div>
                <Text variant="h2" className="text-3xl font-bold mb-1">{currentTier.label}</Text>
                <div className="text-sm text-white/80 font-mono">Level {profile.level}</div>
             </div>
             <div className="text-right">
                <div className="text-3xl font-bold flex items-center justify-end gap-1">
                    <Star fill="currentColor" className="text-yellow-400" size={24} /> 
                    {profile.xp}
                </div>
                <div className="text-xs text-white/60 uppercase tracking-widest">Total XP</div>
             </div>
          </div>

          {/* Progress Bar in Header */}
          <div className="relative pt-2">
             <div className="flex justify-between text-xs font-bold mb-2 uppercase tracking-wide opacity-80">
                <span>{currentTier.minXp} XP</span>
                {nextTier ? <span>{nextTier.minXp} XP</span> : <span>Max Level</span>}
             </div>
             <div className="h-4 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm border border-white/10">
                <div 
                   className="h-full bg-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.6)] transition-all duration-1000 ease-out relative"
                   style={{ width: `${progressPercent}%` }}
                >
                    <div className="absolute inset-0 bg-white/30 w-full animate-shimmer" />
                </div>
             </div>
             {nextTier && (
                 <div className="text-center mt-3 text-xs font-medium bg-black/20 inline-block px-3 py-1 rounded-full backdrop-blur-md border border-white/10 mx-auto block w-fit">
                    {xpNeeded} XP to reach {nextTier.label}
                 </div>
             )}
          </div>
        </div>

        {/* Tiers List */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-black/20 custom-scrollbar">
           <div className="space-y-4">
              {LOYALTY_TIERS.map((tier) => {
                 const isPassed = profile.level > tier.level;
                 const isCurrent = profile.level === tier.level;
                 const isLocked = profile.level < tier.level;

                 return (
                    <div 
                       key={tier.level}
                       className={`
                          p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden
                          ${isCurrent 
                             ? 'bg-white dark:bg-white/10 border-blue-500 shadow-lg scale-[1.02] z-10' 
                             : isPassed 
                                ? 'bg-white/50 dark:bg-white/5 border-transparent opacity-70 grayscale-[0.5]' 
                                : 'bg-gray-100 dark:bg-white/5 border-transparent opacity-50'}
                       `}
                    >
                       <div className="flex items-start justify-between mb-4 relative z-10">
                          <div className="flex items-center gap-4">
                             <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${
                                isCurrent ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 
                                isPassed ? 'bg-green-500 text-white' : 
                                'bg-gray-300 dark:bg-white/10 text-gray-500'
                             }`}>
                                {isPassed ? <CheckCircle size={24} /> : isLocked ? <Lock size={20} /> : tier.level}
                             </div>
                             <div>
                                <h3 className={`font-bold text-lg ${isCurrent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>
                                   {tier.label}
                                </h3>
                                <p className="text-xs text-gray-500 font-mono">Unlocks at {tier.minXp} XP</p>
                             </div>
                          </div>
                          
                          {tier.discount > 0 && (
                             <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                                isCurrent ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                                'bg-gray-200 text-gray-600 dark:bg-white/10 dark:text-gray-400'
                             }`}>
                                {(tier.discount * 100).toFixed(0)}% OFF
                             </div>
                          )}
                       </div>

                       <div className="pl-16 relative z-10">
                          <ul className="space-y-2">
                             {tier.perks.map((perk, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                   <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current opacity-50" />
                                   <span className={isLocked ? 'blur-[2px] select-none' : ''}>
                                      {isLocked ? 'Locked mystery perk' : perk}
                                   </span>
                                </li>
                             ))}
                          </ul>
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
