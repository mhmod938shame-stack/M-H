import React, { useState, useEffect, useMemo } from 'react';
import { 
  History, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Loader2,
  Wallet,
  AlertCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { formatCurrency } from '../lib/utils';
import { Card } from './Card';
import { Badge } from './Badge';
import { db, collection, onSnapshot, query, orderBy, OperationType, handleFirestoreError } from '../services/firebase';
import { Sale, Product } from '../types';

export function AccountView() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeSales = onSnapshot(query(collection(db, 'sales'), orderBy('createdAt', 'desc')), (snapshot) => {
      setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'sales'));

    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'products'));

    return () => {
      unsubscribeSales();
      unsubscribeProducts();
    };
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const totalDebt = sales.reduce((sum, s) => sum + (s.debt || 0), 0);
    const totalReceived = sales.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    
    // Profit Calculation
    let totalProfit = 0;
    sales.forEach(sale => {
      sale.items.forEach(item => {
        // Look up cost price from sale snapshot if available, else current product info
        const cost = item.costPrice || 0;
        totalProfit += (item.price - cost) * item.quantity;
      });
    });

    const inventoryValue = products.reduce((sum, p) => sum + (p.costPrice || 0) * p.stock, 0);

    return { totalRevenue, totalDebt, totalReceived, totalProfit, inventoryValue };
  }, [sales, products]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-zinc-400" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4 md:p-8 space-y-6 md:space-y-8 bg-[#F8FAFC] overflow-y-auto no-scrollbar">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Main Account</h1>
        <p className="text-slate-500 text-xs md:text-sm font-medium italic">Automatic financial summary (In/Out/Warehouse)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="p-6 border-slate-100 shadow-sm bg-blue-600 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <DollarSign size={20} />
            </div>
            <Badge className="bg-white/20 text-white font-black text-[9px] border-none">Total Sales</Badge>
          </div>
          <p className="text-[10px] uppercase font-black text-blue-100 tracking-widest mb-1 opacity-80">Final Total</p>
          <h2 className="text-2xl font-black font-mono tracking-tighter">{formatCurrency(stats.totalRevenue)}</h2>
        </Card>

        <Card className="p-6 border-slate-100 shadow-sm bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
            <Badge variant="success" className="font-black text-[9px]">Net Profit</Badge>
          </div>
          <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Earned Profit</p>
          <h2 className="text-2xl font-black font-mono tracking-tighter text-emerald-600">{formatCurrency(stats.totalProfit)}</h2>
        </Card>

        <Card className="p-6 border-slate-100 shadow-sm bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center text-xs font-bold">DEBT</div>
            <Badge variant="error" className="font-black text-[9px]">Pending</Badge>
          </div>
          <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Unpaid Amount</p>
          <h2 className="text-2xl font-black font-mono tracking-tighter text-rose-600">{formatCurrency(stats.totalDebt)}</h2>
        </Card>

        <Card className="p-6 border-slate-100 shadow-sm bg-slate-900 border-none">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-white/10 text-white rounded-xl flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <Badge className="bg-white/10 text-white font-black text-[9px] border-none">Vault</Badge>
          </div>
          <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1 opacity-80 italic">Capital in Stock</p>
          <h2 className="text-2xl font-black font-mono tracking-tighter text-white">{formatCurrency(stats.inventoryValue)}</h2>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <Card className="p-6 md:p-8 border-slate-100 shadow-xl rounded-[32px] md:rounded-[40px]">
          <h3 className="font-black text-slate-800 text-lg mb-6 tracking-tight">Debt Breakdown</h3>
          <div className="space-y-4">
            {sales.filter(s => s.debt > 0).slice(0, 5).map(sale => (
               <div key={sale.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Order #{sale.id.slice(-6)}</p>
                      <p className="text-[9px] text-slate-400 font-mono italic">{new Date(sale.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-rose-600 font-mono">{formatCurrency(sale.debt)}</p>
                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Remaining</p>
                  </div>
               </div>
            ))}
            {sales.filter(s => s.debt > 0).length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-300 opacity-50">
                <AlertCircle size={40} strokeWidth={1} />
                <p className="text-[10px] font-black uppercase tracking-widest mt-2">No Active Debts</p>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-4 md:p-8 border-slate-100 shadow-xl rounded-[32px] md:rounded-[40px] flex flex-col">
          <h3 className="font-black text-slate-800 text-lg mb-6 tracking-tight">Cashflow Visualization</h3>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Total Revenue', value: stats.totalRevenue, fill: '#3b82f6' },
                { name: 'Received', value: stats.totalReceived, fill: '#10b981' },
                { name: 'Outstanding Debt', value: stats.totalDebt, fill: '#f43f5e' },
                { name: 'Stock Value', value: stats.inventoryValue, fill: '#0f172a' }
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: '#64748b' }} />
                <YAxis hide />
                <Tooltip 
                   cursor={{ fill: '#f8fafc' }}
                   contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[12, 12, 12, 12]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
