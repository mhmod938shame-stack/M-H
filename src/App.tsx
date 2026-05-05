/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { Sidebar } from './components/Sidebar';
import { POSView } from './components/POSView';
import { InventoryView } from './components/InventoryView';
import { SalesView } from './components/SalesView';
import { AccountView } from './components/AccountView';
import { PurchasesView } from './components/PurchasesView';
import { ToolsView } from './components/ToolsView';
import { LoginView } from './components/LoginView';
import { motion, AnimatePresence } from 'motion/react';

type View = 'out' | 'warehouse' | 'in' | 'account' | 'sales' | 'tools' | 'settings';

function MainApp() {
  const { user, loading } = useFirebase();
  const [currentView, setCurrentView] = useState<View>('out');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Initializing System...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginView />;
  }

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] overflow-hidden font-sans text-slate-900 selection:bg-blue-600 selection:text-white flex-col-reverse md:flex-row">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="h-full w-full"
          >
            {currentView === 'out' && <POSView />}
            {currentView === 'warehouse' && <InventoryView />}
            {currentView === 'in' && <PurchasesView />}
            {currentView === 'account' && <AccountView />}
            {currentView === 'sales' && <SalesView />}
            {currentView === 'tools' && <ToolsView />}
            {currentView === 'settings' && (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                  <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-400 rounded-full animate-spin" />
                </div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Settings Hub</h2>
                <p className="text-slate-500 font-medium italic max-w-sm">Configuration modules are being finalized for production release.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <MainApp />
    </FirebaseProvider>
  );
}
