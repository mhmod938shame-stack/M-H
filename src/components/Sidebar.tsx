import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  History, 
  Settings, 
  LogOut,
  ChevronRight,
  User as UserIcon,
  Truck,
  Wallet,
  Wrench
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useFirebase } from '../context/FirebaseContext';
import { Button } from './Button';
import { motion } from 'motion/react';

type View = 'out' | 'warehouse' | 'in' | 'account' | 'sales' | 'tools' | 'settings';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const { user, logout, isAdmin } = useFirebase();

  const menuItems = [
    { id: 'account', label: 'Account', icon: Wallet, adminOnly: false },
    { id: 'in', label: 'Stock In', icon: Truck, adminOnly: true },
    { id: 'out', label: 'Stock Out', icon: ShoppingCart, adminOnly: false },
    { id: 'warehouse', label: 'Warehouse', icon: Package, adminOnly: false },
    { id: 'sales', label: 'History', icon: History, adminOnly: false },
    { id: 'tools', label: 'Tools', icon: Wrench, adminOnly: false },
  ];

  return (
    <div className="flex h-16 w-full flex-row items-center border-t border-slate-800 bg-slate-900 px-6 gap-0 justify-around overflow-visible md:h-full md:w-20 md:flex-col md:border-r md:border-t-0 md:py-6 md:gap-8 overflow-y-auto no-scrollbar shrink-0 z-50">
      <div className="hidden md:flex h-12 w-12 items-center justify-center rounded-xl bg-white text-black font-black text-xl shadow-lg shadow-black/20 tracking-tighter">
        MH
      </div>

      <nav className="flex flex-row md:flex-col gap-8 md:gap-6 w-full md:w-auto justify-around md:justify-start">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          if (item.adminOnly && !isAdmin) return null;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as View)}
              title={item.label}
              className={cn(
                'group flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-200 cursor-pointer relative',
                isActive 
                  ? 'bg-slate-800 text-blue-400' 
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <Icon size={22} />
              {isActive && (
                <motion.div 
                  layoutId="active-indicator"
                  className="absolute -bottom-2 md:bottom-auto md:-right-1 h-1.5 w-1.5 rounded-full bg-blue-400" 
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="hidden md:flex mt-auto flex-col items-center gap-6">
        <button 
          onClick={logout}
          title="Logout"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
        >
          <LogOut size={22} />
        </button>
        <div className="h-10 w-10 rounded-xl overflow-hidden border border-slate-700 shadow-sm bg-slate-800 flex items-center justify-center text-slate-300 text-xs font-bold uppercase">
          {user?.displayName?.slice(0, 2) || '??'}
        </div>
      </div>
      
      {/* Mobile-only logout button if needed, but usually kept simple */}
      <button 
        onClick={logout}
        className="flex md:hidden h-10 w-10 items-center justify-center rounded-lg text-slate-500"
      >
        <LogOut size={22} />
      </button>
    </div>
  );
}
