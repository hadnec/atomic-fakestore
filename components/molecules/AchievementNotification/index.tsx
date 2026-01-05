import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../../hooks/useCustomHooks';
import { hideAchievementNotification } from '../../../store/uiSlice';
import { Trophy } from 'lucide-react';
import { Text } from '../../atoms/Text';

export const AchievementNotification: React.FC = () => {
  const dispatch = useAppDispatch();
  const achievement = useAppSelector(state => state.ui.achievementNotification);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (achievement) {
      // Small delay to allow render before animation
      setTimeout(() => setIsActive(true), 50);

      // Xbox achievement sound effect timing would go here
      // const audio = new Audio('/achievement.mp3'); audio.play();

      const timer = setTimeout(() => {
        setIsActive(false);
        setTimeout(() => {
            dispatch(hideAchievementNotification());
        }, 500); // Wait for exit animation
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [achievement, dispatch]);

  if (!achievement) return null;

  return (
    <div className="fixed top-12 left-0 right-0 z-[110] flex justify-center pointer-events-none">
       <div 
         className={`
            bg-neutral-900 text-white rounded-full pl-3 pr-8 py-3 flex items-center gap-4 shadow-2xl border border-white/10
            transform transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
            ${isActive ? 'translate-y-0 opacity-100 scale-100' : '-translate-y-20 opacity-0 scale-95'}
         `}
       >
          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse-fast shrink-0">
             <Trophy size={20} className="text-black fill-current" />
          </div>
          
          <div className="flex flex-col min-w-[200px]">
             <Text variant="caption" className="text-green-500 font-bold uppercase tracking-widest text-[10px] leading-tight mb-0.5">Achievement Unlocked</Text>
             <Text variant="body" className="font-bold leading-none text-sm">{achievement.title}</Text>
             <div className="flex items-center gap-2 mt-1">
                 <span className="text-[10px] text-gray-400">{achievement.description}</span>
                 <span className="text-[10px] bg-white/20 px-1.5 rounded text-white font-mono">+{achievement.xpReward} XP</span>
             </div>
          </div>
       </div>
    </div>
  );
};
