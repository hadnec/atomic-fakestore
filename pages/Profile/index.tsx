import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch, useSeo } from '../../hooks/useCustomHooks';
import { createProfile, deleteProfile } from '../../store/userSlice';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';
import { AtomImage } from '../../components/atoms/Image';
import { LOYALTY_TIERS, Order } from '../../types';
import { ACHIEVEMENTS_LIST } from '../../store/userSlice';
import { Trophy, Star, Box, Calendar, Lock, Unlock, ChevronRight, LogOut, Trash2, Info } from 'lucide-react';
import * as Icons from 'lucide-react';
import { LevelModal } from '../../components/molecules/LevelModal';

export const Profile: React.FC = () => {
  useSeo({ title: 'My Profile | Atomic Store' });
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { profile } = useAppSelector(state => state.user);
  
  // State for Level Details Modal
  const [isLevelModalOpen, setIsLevelModalOpen] = useState(false);
  
  // Login Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      dispatch(createProfile({ name, email }));
    }
  };

  const handleDeleteProfile = () => {
      if (window.confirm("Are you sure you want to delete your profile? All progress, XP, and history will be lost forever.")) {
          dispatch(deleteProfile());
          navigate('/');
      }
  };

  // Profile View
  if (!profile) {
    return (
      <div className="min-h-screen pt-40 pb-20 px-4 flex items-center justify-center animate-fade-in">
         <div className="max-w-md w-full bg-white dark:bg-white/5 p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-white/10 text-center">
            <div className="w-20 h-20 bg-black text-white dark:bg-white dark:text-black rounded-full flex items-center justify-center mx-auto mb-6">
               <Trophy size={32} />
            </div>
            <Text variant="h2" className="mb-2">Join the Club</Text>
            <Text variant="body" className="text-gray-500 mb-8">Create a profile to earn XP, unlock achievements, and get exclusive discounts.</Text>
            
            <form onSubmit={handleCreate} className="space-y-4">
               <input 
                  type="text" 
                  placeholder="Your Name" 
                  className="w-full p-4 bg-gray-50 dark:bg-black/20 rounded-xl outline-none border border-transparent focus:border-black dark:focus:border-white transition-colors dark:text-white"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
               />
               <input 
                  type="email" 
                  placeholder="Email Address" 
                  className="w-full p-4 bg-gray-50 dark:bg-black/20 rounded-xl outline-none border border-transparent focus:border-black dark:focus:border-white transition-colors dark:text-white"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
               />
               <Button type="submit" className="w-full py-4 mt-2 dark:bg-white dark:text-black">Create Profile</Button>
            </form>
         </div>
      </div>
    );
  }

  // Calculate Progress Logic
  const getProgressValue = (achievementId: string) => {
     switch (achievementId) {
         case 'BIG_SPENDER':
             const maxOrder = Math.max(0, ...profile.orders.map(o => o.total));
             return maxOrder;
         case 'SEARCH_EXPLORER':
             try { return JSON.parse(localStorage.getItem('searchHistory') || '[]').length; } catch { return 0; }
         case 'CART_HOARDER':
             try { return JSON.parse(localStorage.getItem('cart') || '[]').length; } catch { return 0; }
         case 'WINDOW_SHOPPER':
             try { return JSON.parse(localStorage.getItem('productHistory') || '[]').length; } catch { return 0; }
         case 'REPEAT_CUSTOMER':
             return profile.orders.length;
         case 'LOYALIST':
             return profile.level;
         default:
             return profile.achievements.includes(achievementId) ? 1 : 0;
     }
  };

  // Find Nearest Achievements
  const unlockedIds = profile.achievements;
  const lockedAchievements = ACHIEVEMENTS_LIST.filter(a => !unlockedIds.includes(a.id));
  
  const nearestAchievements = lockedAchievements.sort((a, b) => {
      const progA = Math.min(1, getProgressValue(a.id) / (a.progressTarget || 1));
      const progB = Math.min(1, getProgressValue(b.id) / (b.progressTarget || 1));
      return progB - progA;
  }).slice(0, 3);

  // Level Progress
  const currentTier = LOYALTY_TIERS.find(t => t.level === profile.level) || LOYALTY_TIERS[0];
  const nextTier = LOYALTY_TIERS.find(t => t.level === profile.level + 1);
  const progressPercent = nextTier 
      ? Math.min(100, Math.max(0, ((profile.xp - currentTier.minXp) / (nextTier.minXp - currentTier.minXp)) * 100))
      : 100;

  return (
    <>
    <div className="min-h-screen pt-32 pb-20 px-4 animate-fade-in">
      <div className="container mx-auto max-w-5xl">
         
         {/* Hero Header */}
         <div className="flex flex-col md:flex-row items-center gap-8 mb-16 relative">
            <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center shadow-2xl ring-8 ring-white dark:ring-white/5">
               <span className="text-4xl font-bold text-white">{profile.name.charAt(0)}</span>
            </div>
            <div className="text-center md:text-left flex-1">
               <Text variant="h1" className="mb-2">{profile.name}</Text>
               <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-gray-500 dark:text-gray-400 text-sm">
                  <span>Member since {new Date(profile.joinDate).getFullYear()}</span>
                  <span className="hidden md:inline">•</span>
                  <span>{profile.email}</span>
                  <span className="hidden md:inline">•</span>
                  <span className="text-accent font-semibold">{unlockedIds.length} / {ACHIEVEMENTS_LIST.length} Achievements Unlocked</span>
               </div>
            </div>
            
            {/* Level Card (Clickable) */}
            <button 
               onClick={() => setIsLevelModalOpen(true)}
               className="bg-white dark:bg-white/5 p-6 rounded-3xl shadow-xl border border-white/50 dark:border-white/10 w-full md:w-80 group hover:scale-105 transition-all duration-300 text-left relative overflow-hidden"
            >
               {/* Shine effect on hover */}
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[200%] group-hover:animate-shimmer" />

               <div className="flex justify-between items-center mb-4">
                  <div className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-1">
                     Level {profile.level} <Info size={12} />
                  </div>
                  <div className="flex items-center gap-1 text-yellow-500 font-bold">
                     <Star size={16} fill="currentColor" /> {profile.xp} XP
                  </div>
               </div>
               <Text variant="h3" className="mb-1">{currentTier.label}</Text>
               <div className="text-xs text-gray-500 mb-4">
                  {(currentTier.discount * 100).toFixed(0)}% Discount Applied
               </div>
               
               {/* Progress Bar */}
               <div className="h-3 w-full bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div 
                     className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-1000 ease-out"
                     style={{ width: `${progressPercent}%` }}
                  />
               </div>
               {nextTier ? (
                 <div className="text-[10px] text-right mt-1 text-gray-400">
                    {nextTier.minXp - profile.xp} XP to next level
                 </div>
               ) : (
                 <div className="text-[10px] text-right mt-1 text-gray-400">
                    Max Level Reached!
                 </div>
               )}
            </button>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Nearest Achievements */}
            <div className="lg:col-span-1 space-y-8">
               <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/5">
                  <div className="flex items-center justify-between mb-6">
                    <Text variant="h3" className="flex items-center gap-2">
                        <Trophy size={20} className="text-yellow-500" /> Next Goals
                    </Text>
                    <Link to="/achievements" className="text-xs font-bold text-accent hover:underline">VIEW ALL</Link>
                  </div>
                  
                  {nearestAchievements.length === 0 && (
                      <div className="text-center py-4 text-gray-400 text-sm">
                          All available achievements unlocked!
                      </div>
                  )}

                  <div className="grid grid-cols-1 gap-4">
                     {nearestAchievements.map(achievement => {
                        // @ts-ignore
                        const IconComponent = Icons[achievement.icon] || Trophy;
                        const current = getProgressValue(achievement.id);
                        const target = achievement.progressTarget || 1;
                        const percent = Math.min(100, (current / target) * 100);

                        return (
                           <div key={achievement.id} className="flex flex-col gap-2 p-4 rounded-2xl border border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5">
                              <div className="flex items-center gap-3 opacity-70">
                                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-white/10 flex items-center justify-center text-gray-400">
                                     <IconComponent size={14} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                     <p className="font-bold text-sm truncate dark:text-white">{achievement.title}</p>
                                     <p className="text-[10px] text-gray-500 truncate">{achievement.description}</p>
                                  </div>
                              </div>
                              
                              {/* Mini Progress Bar */}
                              <div className="w-full bg-gray-200 dark:bg-black/40 h-1.5 rounded-full overflow-hidden mt-1">
                                  <div className="h-full bg-blue-500" style={{ width: `${percent}%` }} />
                              </div>
                              <div className="text-[10px] text-right text-gray-400">
                                  {current} / {target} {achievement.progressUnit || ''}
                              </div>
                           </div>
                        );
                     })}
                  </div>
               </div>
            </div>

            {/* Right Column: Order History */}
            <div className="lg:col-span-2">
               <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 h-full">
                  <Text variant="h3" className="mb-6 flex items-center gap-2">
                     <Box size={20} /> Order History
                  </Text>

                  {profile.orders.length === 0 ? (
                     <div className="text-center py-12 text-gray-400">
                        <Box size={48} className="mx-auto mb-4 opacity-20" />
                        <p>No orders yet. Start shopping to earn XP!</p>
                     </div>
                  ) : (
                     <div className="space-y-4">
                        {profile.orders.map((order: Order) => (
                           <div 
                              key={order.id} 
                              onClick={() => navigate(`/order/${order.id}`)}
                              className="group cursor-pointer p-6 rounded-3xl bg-gray-50 dark:bg-black/20 hover:bg-gray-100 dark:hover:bg-black/40 transition-all border border-gray-100 dark:border-white/5 hover:shadow-lg"
                           >
                              <div className="flex flex-wrap justify-between items-start gap-4 mb-4 border-b border-gray-200 dark:border-white/10 pb-4">
                                 <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-mono font-bold text-sm text-slate-900 dark:text-white">{order.id}</p>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${order.status === 'Cancelled' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>{order.status}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                       <Calendar size={12} /> {new Date(order.date).toLocaleDateString()}
                                    </div>
                                 </div>
                                 <div className="text-right">
                                    <p className="font-bold text-lg dark:text-white">${order.total.toFixed(2)}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${order.status === 'Cancelled' ? 'text-red-600 bg-red-100 dark:bg-red-900/30' : 'text-green-600 bg-green-100 dark:bg-green-900/30'}`}>
                                        {order.status === 'Cancelled' ? `XP Deducted` : `+${order.xpEarned} XP`}
                                    </span>
                                 </div>
                              </div>
                              
                              <div className="flex items-center justify-between">
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {order.items.slice(0, 4).map(item => (
                                        <div key={item.id} className="w-12 h-12 bg-white dark:bg-white/10 rounded-lg p-2 flex-shrink-0 border border-gray-200 dark:border-white/5" title={item.title}>
                                        <AtomImage src={item.image} fit="contain" />
                                        </div>
                                    ))}
                                    {order.items.length > 4 && (
                                        <div className="w-12 h-12 bg-gray-200 dark:bg-white/5 rounded-lg flex items-center justify-center text-xs font-bold text-gray-500">
                                            +{order.items.length - 4}
                                        </div>
                                    )}
                                </div>
                                <div className="text-gray-400 group-hover:translate-x-1 transition-transform">
                                    <ChevronRight size={20} />
                                </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
            </div>

         </div>

         {/* Delete Profile Section */}
         <div className="mt-16 pt-8 border-t border-gray-200 dark:border-white/10 flex justify-center">
             <button 
                onClick={handleDeleteProfile}
                className="group flex items-center gap-2 px-6 py-3 rounded-xl text-red-500 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
             >
                <Trash2 size={18} className="group-hover:scale-110 transition-transform" />
                <span className="font-medium">Delete Profile</span>
             </button>
         </div>
      </div>
    </div>

    {/* Level Modal Component */}
    <LevelModal 
      isOpen={isLevelModalOpen} 
      onClose={() => setIsLevelModalOpen(false)} 
      profile={profile} 
    />
    </>
  );
};
