import React, { useState, useEffect, useMemo } from 'react';
import { History, Search, Download, Calendar, ArrowUpRight, TrendingUp, DollarSign, Users, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, cn } from '../lib/utils';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { db, collection, query, orderBy, onSnapshot, limit, OperationType, handleFirestoreError } from '../services/firebase';
import { Sale } from '../types';

export function SalesView() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'sales'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
      setSales(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'sales');
    });

    return () => unsubscribe();
  }, []);

  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const totalDebt = sales.reduce((sum, s) => sum + (s.debt || 0), 0);
  const avgOrder = sales.length > 0 ? totalRevenue / sales.length : 0;

  // Chart Data (Mocking grouping by time from real sales)
  const chartData = useMemo(() => {
    // Simple hourly bucket for the last 24h of current sales
    const buckets: Record<string, number> = {};
    sales.forEach(s => {
      const date = new Date(s.createdAt);
      const hour = date.getHours();
      const label = `${hour}:00`;
      buckets[label] = (buckets[label] || 0) + s.total;
    });

    return Object.entries(buckets)
      .map(([time, amount]) => ({ time, amount }))
      .sort((a, b) => parseInt(a.time) - parseInt(b.time));
  }, [sales]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-zinc-400" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4 md:p-8 space-y-6 md:space-y-8 bg-[#F8FAFC]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">History & Logs</h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium">Record of all stock-out events</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              placeholder="Search sales..." 
              className="bg-white border border-slate-200 rounded-full pl-10 pr-6 py-2.5 text-xs w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="p-4 md:p-6 border-slate-100 shadow-sm bg-blue-50">
          <p className="text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1">Total Revenue</p>
          <h2 className="text-lg md:text-2xl font-black font-mono tracking-tighter text-slate-800">{formatCurrency(totalRevenue)}</h2>
        </Card>
        <Card className="p-4 md:p-6 border-slate-100 shadow-sm bg-rose-50">
          <p className="text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1">Total Debt</p>
          <h2 className="text-lg md:text-2xl font-black font-mono tracking-tighter text-rose-600">{formatCurrency(totalDebt)}</h2>
        </Card>
        <Card className="p-4 md:p-6 border-slate-100 shadow-sm">
          <p className="text-[8px] md:text-[10px] uppercase tracking-[0.2em] font-black text-slate-400 mb-1">Total Orders</p>
          <h2 className="text-lg md:text-2xl font-black font-mono tracking-tighter text-slate-800">{sales.length}</h2>
        </Card>
      </div>

      <div className="flex-1 overflow-hidden">
        <Card className="h-full flex flex-col border-slate-100 shadow-xl rounded-[32px] md:rounded-[40px] overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-black text-slate-800 text-lg md:text-xl tracking-tight">Recent Transactions</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 custom-scrollbar bg-white no-scrollbar">
            {sales.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-4 opacity-50">
                 <History size={40} />
                 <p className="text-[10px] font-black uppercase tracking-widest">No Recent Sales</p>
               </div>
            ) : sales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 hover:border-slate-200 transition-all bg-white group">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                    <History size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800 tracking-tight">Order #{sale.id.slice(-6)}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">
                      {new Date(sale.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="hidden md:block text-right">
                    <p className="text-[9px] text-slate-400 font-black uppercase mb-1">Paid Status</p>
                    {sale.debt > 0 ? (
                      <Badge variant="error" className="text-[8px] font-black">{formatCurrency(sale.paidAmount)} / {formatCurrency(sale.total)}</Badge>
                    ) : (
                      <Badge variant="success" className="text-[8px] font-black">Fully Paid</Badge>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-900 font-mono italic">{formatCurrency(sale.total)}</p>
                    <p className={cn(
                      "text-[8px] font-black uppercase tracking-widest mt-1",
                      sale.debt > 0 ? "text-rose-600" : "text-emerald-600"
                    )}>
                      {sale.debt > 0 ? `DEBT: ${formatCurrency(sale.debt)}` : 'COMPLETED'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
