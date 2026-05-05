import React, { useState } from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { Button } from './Button';
import { Input } from './Input';
import { Card } from './Card';
import { Badge } from './Badge';
import { LayoutDashboard, ShieldCheck, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

export function LoginView() {
  const { login } = useFirebase();

  const handleLogin = async () => {
    await login();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 selection:bg-blue-600 selection:text-white">
      <div className="absolute inset-x-0 top-0 h-[40vh] bg-slate-900 clip-path-slant" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 0% 100%)' }} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        <div className="mb-10 flex flex-col items-center text-center">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] bg-white text-black shadow-2xl skew-x-[-4deg] border-2 border-black"
          >
            <span className="text-3xl font-black tracking-tighter">MH</span>
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-7xl font-black text-white tracking-tighter mb-2"
          >
            MH
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-slate-400 font-medium uppercase tracking-[0.3em] text-[10px]"
          >
            Next-Gen Cashier Interface
          </motion.p>
        </div>

        <Card className="p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] border-0 bg-white rounded-[40px]">
          <div className="space-y-8">
            <div className="text-center space-y-3">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Access</h2>
              <p className="text-sm text-slate-500 font-medium italic">Authenticate with your workspace credentials</p>
            </div>

            <div className="pt-4">
              <Button 
                onClick={handleLogin}
                className="w-full h-16 font-black text-lg rounded-3xl shadow-xl shadow-blue-600/20 group overflow-hidden relative"
                size="lg"
              >
                <div className="absolute inset-0 bg-linear-to-r from-blue-600 to-indigo-600 group-hover:scale-105 transition-transform" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  <ShieldCheck size={24} />
                  Authorize via Workspace
                </span>
              </Button>
            </div>

            <div className="flex items-center gap-4 py-2">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Security Protocol</span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <ShieldCheck size={16} className="text-blue-500" />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider leading-none">AES-256</span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <UserIcon size={16} className="text-emerald-500" />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider leading-none">RBAC OK</span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-50 flex flex-col items-center gap-4">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="rounded-full px-4 py-1 text-[9px] font-black border-slate-200 text-slate-400">Node v22.14</Badge>
              <Badge variant="outline" className="rounded-full px-4 py-1 text-[9px] font-black border-slate-200 text-slate-400">RC-04</Badge>
            </div>
          </div>
        </Card>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-10 text-center text-xs text-slate-400 font-medium leading-relaxed italic"
        >
          Proprietary Software. Unauthorized access is strictly prohibited.<br />
          MH Global &copy; 2026. All operations are logged.
        </motion.p>
      </motion.div>
    </div>
  );
}
