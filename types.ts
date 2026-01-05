export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export enum LoadingStatus {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
}

export interface CartItem extends Product {
  quantity: number;
}

export interface SearchHistoryItem {
  term: string;
  timestamp: number;
}

export interface ProductVisit {
  id: number;
  title: string;
  image: string;
  timestamp: number;
}

// User & Gamification Types
export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  date: number;
  items: CartItem[];
  total: number;
  discountApplied: number;
  xpEarned: number;
  shippingAddress: string;
  status: OrderStatus;
  estimatedDelivery?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: number; // timestamp if unlocked
  xpReward: number;
  // For progress tracking logic
  progressTarget?: number; 
  progressUnit?: string;
  isHidden?: boolean; 
}

export interface UserProfile {
  name: string;
  email: string;
  joinDate: number;
  xp: number;
  level: number;
  orders: Order[];
  achievements: string[]; // IDs of unlocked achievements
}

export const LOYALTY_TIERS = [
  { 
    level: 1, 
    minXp: 0, 
    discount: 0.0, 
    label: 'Rookie',
    perks: ['Access to store', 'Basic profile customization', 'Order tracking']
  },
  { 
    level: 2, 
    minXp: 1000, 
    discount: 0.03, 
    label: 'Shopper',
    perks: ['3% Store-wide discount', 'Unlocks "Loyalist" Achievement', 'Priority Support']
  },
  { 
    level: 3, 
    minXp: 5000, 
    discount: 0.05, 
    label: 'VIP',
    perks: ['5% Store-wide discount', 'Early access to sales', 'Extended returns (45 days)']
  },
  { 
    level: 4, 
    minXp: 15000, 
    discount: 0.10, 
    label: 'Elite',
    perks: ['10% Store-wide discount', 'Free Express Shipping', 'Exclusive "Elite" badge']
  },
  { 
    level: 5, 
    minXp: 50000, 
    discount: 0.15, 
    label: 'Legend',
    perks: ['15% Store-wide discount', 'Personal Concierge', 'Mystery Gift on Birthday', 'Voting rights on new products']
  },
];
