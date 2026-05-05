import React, { useState, useEffect } from 'react';
import { Truck, Plus, Package, Calendar, Loader2, Save, X, Search } from 'lucide-react';
import { db, collection, onSnapshot, addDoc, doc, updateDoc, OperationType, handleFirestoreError, query, orderBy } from '../services/firebase';
import { Product } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { motion, AnimatePresence } from 'motion/react';

interface Purchase {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  costPrice: number;
  total: number;
  createdAt: number;
}

export function PurchasesView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [newPurchase, setNewPurchase] = useState({
    productId: '',
    quantity: 1,
    costPrice: 0
  });

  useEffect(() => {
    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });

    const unsubPurchases = onSnapshot(query(collection(db, 'purchases'), orderBy('createdAt', 'desc')), (snapshot) => {
      setPurchases(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Purchase)));
      setLoading(false);
    });

    return () => {
      unsubProducts();
      unsubPurchases();
    };
  }, []);

  const handleAddPurchase = async () => {
    const product = products.find(p => p.id === newPurchase.productId);
    if (!product || newPurchase.quantity <= 0) return;

    try {
      // 1. Record purchase
      const purchaseData = {
        productId: product.id,
        productName: product.name,
        quantity: newPurchase.quantity,
        costPrice: newPurchase.costPrice || product.costPrice || 0,
        total: (newPurchase.costPrice || product.costPrice || 0) * newPurchase.quantity,
        createdAt: Date.now()
      };
      await addDoc(collection(db, 'purchases'), purchaseData);

      // 2. Update stock and costPrice in Product
      const productRef = doc(db, 'products', product.id);
      await updateDoc(productRef, {
        stock: product.stock + newPurchase.quantity,
        costPrice: newPurchase.costPrice || product.costPrice // Optionally update cost price to latest
      });

      setIsAdding(false);
      setNewPurchase({ productId: '', quantity: 1, costPrice: 0 });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'purchases');
    }
  };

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
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Supply (Stock In)</h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium">Record incoming warehouse materials</p>
        </div>
        <Button className="gap-2 rounded-full font-black uppercase tracking-wider text-[10px] h-12 px-8" onClick={() => setIsAdding(true)}>
          <Plus size={18} />
          New Intake
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-center gap-5 border-slate-100 shadow-sm col-span-1">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
             <Truck size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest leading-none mb-1">Weekly Intake</p>
            <p className="text-2xl font-black text-slate-800 font-mono tracking-tighter">
              {purchases.filter(p => p.createdAt > Date.now() - 7 * 24 * 60 * 60 * 1000).length}
            </p>
          </div>
        </Card>
      </div>

      <Card className="flex-1 overflow-hidden border-slate-200 shadow-xl rounded-[32px] md:rounded-[40px] flex flex-col bg-white">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-white">
          <h3 className="font-black text-slate-800 text-lg">Purchase Logs</h3>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              placeholder="Search purchases..." 
              className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-full text-[10px] w-48 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-auto no-scrollbar py-2">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-white border-b border-slate-100 z-10">
              <tr>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Qty</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Cost/Unit</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 px-4">
              {purchases.filter(p => p.productName.toLowerCase().includes(search.toLowerCase())).map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-6">
                    <p className="text-[10px] font-bold text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</p>
                    <p className="text-[9px] text-slate-400 font-mono italic">{new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-black text-slate-800">{p.productName}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Warehouse In</p>
                  </td>
                  <td className="px-8 py-6 font-mono font-black text-blue-600">+{p.quantity}</td>
                  <td className="px-8 py-6 text-right font-mono text-xs text-slate-400 italic">{formatCurrency(p.costPrice)}</td>
                  <td className="px-8 py-6 text-right font-mono text-sm font-black text-slate-800 italic">{formatCurrency(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
               onClick={() => setIsAdding(false)}
            />
            <motion.div
               initial={{ scale: 0.9, opacity: 0, y: 20 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.9, opacity: 0, y: 20 }}
               className="relative w-full max-w-md"
            >
              <Card className="p-8 rounded-[32px] md:rounded-[40px] shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-2xl font-black text-slate-900 tracking-tight italic">Record intake</h2>
                   <Button variant="ghost" className="rounded-full" size="icon" onClick={() => setIsAdding(false)}>
                     <X size={20} />
                   </Button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Product</label>
                    <select 
                       className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-slate-800 appearance-none"
                       value={newPurchase.productId}
                       onChange={(e) => {
                         const p = products.find(prod => prod.id === e.target.value);
                         setNewPurchase({ ...newPurchase, productId: e.target.value, costPrice: p?.costPrice || 0 });
                       }}
                    >
                      <option value="">Select Item...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (Now: {p.stock} units)</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">In-Quantity</label>
                      <input 
                         type="number"
                         className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono font-black"
                         value={newPurchase.quantity}
                         onChange={(e) => setNewPurchase({ ...newPurchase, quantity: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Cost</label>
                      <input 
                         type="number"
                         step="0.01"
                         className="w-full h-14 bg-slate-50 border border-slate-200 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono italic"
                         value={newPurchase.costPrice}
                         onChange={(e) => setNewPurchase({ ...newPurchase, costPrice: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-between">
                    <div>
                      <p className="text-[11x] font-black text-indigo-900 uppercase tracking-wider">Total Purchase</p>
                      <p className="text-[9px] text-indigo-400 italic">This will be added to main account</p>
                    </div>
                    <span className="text-xl font-black text-indigo-600 font-mono italic">
                      {formatCurrency(newPurchase.quantity * newPurchase.costPrice)}
                    </span>
                  </div>

                  <Button className="w-full h-14 rounded-2xl font-black text-lg shadow-lg shadow-blue-100" onClick={handleAddPurchase} disabled={!newPurchase.productId || newPurchase.quantity <= 0}>
                    Confirm Intake
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
