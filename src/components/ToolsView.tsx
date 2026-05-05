import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Calculator, 
  AlertTriangle, 
  ArrowRight, 
  Trash2, 
  Download, 
  RefreshCcw,
  Zap
} from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { formatCurrency } from '../lib/utils';
import { db, collection, onSnapshot, OperationType, handleFirestoreError } from '../services/firebase';
import { Product } from '../types';

export function ToolsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [calc, setCalc] = useState({ cost: '', price: '', qty: '1' });
  
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'products'));
    return () => unsub();
  }, []);

  const lowStock = products.filter(p => p.stock <= 5);
  
  const profit = (parseFloat(calc.price) || 0) - (parseFloat(calc.cost) || 0);
  const margin = parseFloat(calc.price) ? (profit / parseFloat(calc.price)) * 100 : 0;
  const totalProfit = profit * (parseInt(calc.qty) || 1);

  return (
    <div className="flex flex-col h-full p-4 md:p-8 space-y-6 md:space-y-8 bg-[#F8FAFC] overflow-y-auto no-scrollbar">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Business Tools</h1>
        <p className="text-slate-500 text-xs md:text-sm font-medium italic">Calculators and system health</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Margin Calculator */}
        <Card className="p-6 border-slate-100 shadow-xl rounded-[32px] md:rounded-[40px] bg-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
              <Calculator size={20} />
            </div>
            <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Quick Profit Calculator</h3>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Cost (راس مال)</label>
                <input 
                  type="number" 
                  className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 font-mono text-sm"
                  placeholder="0.00"
                  value={calc.cost}
                  onChange={(e) => setCalc({ ...calc, cost: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Sale Price</label>
                <input 
                  type="number" 
                  className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 font-mono text-sm"
                  placeholder="0.00"
                  value={calc.price}
                  onChange={(e) => setCalc({ ...calc, price: e.target.value })}
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Expected Quantity</label>
              <input 
                type="number" 
                className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 font-mono text-sm"
                value={calc.qty}
                onChange={(e) => setCalc({ ...calc, qty: e.target.value })}
              />
            </div>

            <div className="p-6 rounded-2xl bg-indigo-600 text-white flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Estimated Profit</p>
                <h4 className="text-3xl font-black font-mono tracking-tighter">{formatCurrency(totalProfit)}</h4>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80 italic">Margin</p>
                <p className="text-xl font-black font-mono">{margin.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="p-6 border-slate-100 shadow-xl rounded-[32px] md:rounded-[40px] bg-white flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                <AlertTriangle size={20} />
              </div>
              <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Stock Alerts</h3>
            </div>
            <Badge variant="error" className="font-black text-[10px]">{lowStock.length} Low Items</Badge>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] no-scrollbar">
            {lowStock.map(p => (
              <div key={p.id} className="p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-between group hover:bg-rose-100 transition-colors">
                <div>
                  <p className="text-sm font-black text-slate-800">{p.name}</p>
                  <p className="text-[9px] text-rose-600 font-bold uppercase tracking-widest">Only {p.stock} units left</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <Zap size={14} />
                </div>
              </div>
            ))}
            {lowStock.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center py-12 text-slate-300 italic">
                <p className="text-sm font-bold">All stock levels healthy</p>
                <p className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-50">Nothing to worry about</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-20">
         <button className="flex items-center gap-4 p-6 bg-white border border-slate-100 rounded-[32px] hover:shadow-lg transition-all text-left">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
              <Download size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800">Export Reports</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Excel / CSV Format</p>
            </div>
         </button>

         <button className="flex items-center gap-4 p-6 bg-white border border-slate-100 rounded-[32px] hover:shadow-lg transition-all text-left">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
              <RefreshCcw size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800">Sync Check</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Cloud Database Sync</p>
            </div>
         </button>

         <button className="flex items-center gap-4 p-6 bg-white border border-rose-100 rounded-[32px] hover:shadow-lg transition-all text-left group">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-all">
              <Trash2 size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800">System Reset</p>
              <p className="text-[9px] text-rose-400 font-bold uppercase tracking-widest">Clear all local logs</p>
            </div>
         </button>
      </div>
    </div>
  );
}
