import React, { useState } from 'react';
import { useAppSelector, useSeo } from '../../hooks/useCustomHooks';
import { ACHIEVEMENTS_LIST } from '../../store/userSlice';
import { Text } from '../../components/atoms/Text';
import { Trophy, Lock, Unlock, X } from 'lucide-react';
import * as Icons from 'lucide-react';
import { Achievement } from '../../types';

export const Achievements: React.FC = () => {
  useSeo({ title: 'Achievements | Atomic Store' });
  const { profile } = useAppSelector(state => state.user);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  if (!profile) return <div className="p-20 text-center">Please log in to view achievements.</div>;

  const unlockedIds = profile.achievements;
  const total = ACHIEVEMENTS_LIST.length;
  const unlockedCount = unlockedIds.length;
  const completionPercentage = (unlockedCount / total) * 100;

  // Helper to calculate progress for specific achievements based on live state
  const getProgress = (achievementId: string) => {
     switch (achievementId) {
         case 'BIG_SPENDER':
             const maxOrder = Math.max(0, ...profile.orders.map(o => o.total));
             return maxOrder;
         case 'SEARCH_EXPLORER':
             // We need to access search history, but here we only have user state. 
             // Ideally we pass search count in user profile or access root state.
             // For simplicity, let's assume if it's unlocked, it's 100%, else 0% for now
             // unless we add specific counters to user profile. 
             // Since "SEARCH_HISTORY" is in localStorage, we can peek:
             try {
                const h = JSON.parse(localStorage.getItem('searchHistory') || '[]');
                return h.length;
             } catch { return 0; }
         case 'CART_HOARDER':
             try {
                const c = JSON.parse(localStorage.getItem('cart') || '[]');
                return c.length;
             } catch { return 0; }
         case 'WINDOW_SHOPPER':
             try {
                const v = JSON.parse(localStorage.getItem('productHistory') || '[]');
                return v.length;
             } catch { return 0; }
         case 'REPEAT_CUSTOMER':
             return profile.orders.length;
         case 'LOYALIST':
             return profile.level;
         default:
             return unlockedIds.includes(achievementId) ? 1 : 0;
     }
  };

  return (
    <div className="min-h-screen pt-36 pb-20 px-4 animate-fade-in bg-gray-50 dark:bg-[#0d0d0d]">
      <div className="container mx-auto max-w-5xl">
         
         <div className="text-center mb-12">
            <Text variant="h1" className="mb-4">Achievements</Text>
            <div className="w-full max-w-md mx-auto bg-gray-200 dark:bg-white/10 h-4 rounded-full overflow-hidden">
                <div 
                   className="h-full bg-green-500 transition-all duration-1000"
                   style={{ width: `${completionPercentage}%` }}
                />
            </div>
            <p className="mt-2 text-gray-500">{unlockedCount} / {total} Unlocked</p>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ACHIEVEMENTS_LIST.map(achievement => {
               const isUnlocked = unlockedIds.includes(achievement.id);
               // @ts-ignore
               const IconComponent = Icons[achievement.icon] || Trophy;

               return (
                  <div 
                    key={achievement.id} 
                    onClick={() => setSelectedAchievement(achievement)}
                    className={`
                        relative p-6 rounded-3xl border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl
                        ${isUnlocked 
                            ? 'bg-white dark:bg-white/5 border-green-200 dark:border-green-900/30' 
                            : 'bg-gray-100 dark:bg-black/40 border-transparent opacity-80'}
                    `}
                  >
                     <div className="flex items-start justify-between mb-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isUnlocked ? 'bg-green-100 dark:bg-green-900/20 text-green-600' : 'bg-gray-300 dark:bg-white/10 text-gray-500'}`}>
                           <IconComponent size={24} />
                        </div>
                        {isUnlocked ? <Unlock size={18} className="text-green-500" /> : <Lock size={18} className="text-gray-400" />}
                     </div>
                     
                     <Text variant="h3" className="text-lg font-bold mb-1">{achievement.title}</Text>
                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{achievement.description}</p>
                     
                     <div className="mt-auto pt-4 border-t border-gray-100 dark:border-white/5 flex justify-between items-center">
                        <span className="text-xs font-bold bg-gray-100 dark:bg-white/10 px-2 py-1 rounded text-slate-700 dark:text-gray-300">+{achievement.xpReward} XP</span>
                     </div>
                  </div>
               );
            })}
         </div>
      </div>

      {/* Detail Modal */}
      {selectedAchievement && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedAchievement(null)}>
            <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-[2.5rem] p-8 relative animate-scale-up" onClick={e => e.stopPropagation()}>
               <button onClick={() => setSelectedAchievement(null)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                  <X size={24} className="dark:text-white" />
               </button>

               <div className="flex flex-col items-center text-center">
                   {(() => {
                        const isUnlocked = unlockedIds.includes(selectedAchievement.id);
                        // @ts-ignore
                        const Icon = Icons[selectedAchievement.icon] || Trophy;
                        const currentProgress = getProgress(selectedAchievement.id);
                        const target = selectedAchievement.progressTarget || 1;
                        const progressPercent = Math.min(100, (currentProgress / target) * 100);

                        return (
                            <>
                                <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-2xl ${isUnlocked ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-400'}`}>
                                    <Icon size={40} />
                                </div>
                                <Text variant="h2" className="mb-2">{selectedAchievement.title}</Text>
                                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6 ${isUnlocked ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                    {isUnlocked ? 'Unlocked' : 'Locked'}
                                </div>
                                
                                <p className="text-gray-600 dark:text-gray-300 mb-8 text-lg">
                                    {selectedAchievement.description}
                                </p>
                                
                                {selectedAchievement.progressTarget && (
                                    <div className="w-full bg-gray-100 dark:bg-white/5 rounded-2xl p-6 mb-6">
                                        <div className="flex justify-between text-sm font-bold mb-2 text-slate-900 dark:text-white">
                                            <span>Progress</span>
                                            <span>{currentProgress} / {target} {selectedAchievement.progressUnit}</span>
                                        </div>
                                        <div className="h-3 bg-gray-200 dark:bg-black rounded-full overflow-hidden">
                                            <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${progressPercent}%` }} />
                                        </div>
                                    </div>
                                )}

                                <div className="font-mono text-sm text-gray-400">
                                    Reward: <span className="text-slate-900 dark:text-white font-bold">{selectedAchievement.xpReward} XP</span>
                                </div>
                            </>
                        );
                   })()}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};
