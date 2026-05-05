import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Trash2, Edit3, Save, X, ArrowUpRight, ArrowDownRight, Loader2, TrendingUp } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES, INITIAL_PRODUCTS } from '../constants';
import { cn, formatCurrency } from '../lib/utils';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Badge } from './Badge';
import { motion, AnimatePresence } from 'motion/react';
import { db, collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, writeBatch, OperationType, handleFirestoreError } from '../services/firebase';

export function InventoryView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // New Product State
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'beverages',
    price: 0,
    costPrice: 0,
    stock: 0
  });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prods);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    });

    return () => unsubscribe();
  }, []);

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const batch = writeBatch(db);
      INITIAL_PRODUCTS.forEach((prod) => {
        const newDocRef = doc(collection(db, 'products'));
        batch.set(newDocRef, {
          name: prod.name,
          category: prod.category,
          price: prod.price,
          costPrice: prod.costPrice,
          stock: prod.stock,
          createdAt: Date.now()
        });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleAddProduct = async () => {
    if (!newProduct.name || newProduct.price <= 0) return;
    try {
      await addDoc(collection(db, 'products'), {
        ...newProduct,
        createdAt: Date.now()
      });
      setIsAdding(false);
      setNewProduct({ name: '', category: 'beverages', price: 0, costPrice: 0, stock: 0 });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'products');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalStockValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const lowStockCount = products.filter(p => p.stock < 10).length;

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
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Inventory Control</h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium">Manage stock levels and menu items</p>
        </div>
        <div className="flex gap-3">
          {products.length === 0 && (
            <Button variant="outline" size="sm" onClick={handleSeed} disabled={isSeeding}>
              {isSeeding ? 'Wait...' : 'Seed Data'}
            </Button>
          )}
          <Button 
            className="gap-2 flex-1 md:flex-none justify-center"
            onClick={() => setIsAdding(true)}
          >
            <Plus size={18} />
            Add Item
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        <Card className="p-4 md:p-6 border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3 md:gap-5">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
            <Package size={20} />
          </div>
          <div className="text-center md:text-left">
            <p className="text-[8px] md:text-[10px] uppercase font-black text-slate-400 tracking-widest leading-none mb-1">Products</p>
            <p className="text-xl md:text-2xl font-black text-slate-800 font-mono tracking-tighter">{products.length}</p>
          </div>
        </Card>
        <Card className="p-4 md:p-6 border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3 md:gap-5">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
            <TrendingUp size={20} />
          </div>
          <div className="text-center md:text-left">
            <p className="text-[8px] md:text-[10px] uppercase font-black text-slate-400 tracking-widest leading-none mb-1">Low Stock</p>
            <p className="text-xl md:text-2xl font-black text-amber-600 font-mono tracking-tighter">
              {products.filter(p => p.stock <= 5).length}
            </p>
          </div>
        </Card>
        <Card className="p-4 md:p-6 border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3 md:gap-5 col-span-2 md:col-span-1">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center shrink-0">
            <X size={20} />
          </div>
          <div className="text-center md:text-left">
            <p className="text-[8px] md:text-[10px] uppercase font-black text-slate-400 tracking-widest leading-none mb-1">Out of Stock</p>
            <p className="text-xl md:text-2xl font-black text-rose-600 font-mono tracking-tighter">
              {products.filter(p => p.stock === 0).length}
            </p>
          </div>
        </Card>
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md"
            >
              <Card className="p-6 md:p-8 shadow-2xl rounded-[32px]">
                <div className="mb-6 md:mb-8 flex items-center justify-between">
                  <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Add New Item</h2>
                  <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setIsAdding(false)}>
                    <X size={20} />
                  </Button>
                </div>

                <div className="space-y-4 md:space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Name</label>
                    <input 
                      placeholder="e.g. Arabica Beans" 
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all text-sm"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Sale Price</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all font-mono text-sm"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Cost Price</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all font-mono text-sm"
                        value={newProduct.costPrice}
                        onChange={(e) => setNewProduct({ ...newProduct, costPrice: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Initial Stock</label>
                    <input 
                      type="number" 
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all font-mono text-sm"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                    <select 
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all appearance-none text-sm"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    >
                      {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setIsAdding(false)}>Cancel</Button>
                    <Button className="flex-1 rounded-xl" onClick={handleAddProduct}>Create</Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Card className="flex-1 flex flex-col min-h-0 border-slate-200 shadow-xl rounded-[32px] md:rounded-[40px] overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              placeholder="Search inventory..." 
              className="w-full bg-white border border-slate-200 rounded-full pl-10 pr-6 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-[10px] font-black text-slate-400 uppercase tracking-widest">Filter:</span>
            <Badge variant="info" className="font-bold text-[9px] px-3 py-1">Items: {filteredProducts.length}</Badge>
          </div>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar no-scrollbar">
          <table className="w-full text-left min-w-[600px]">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-100 z-10">
              <tr>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Cost</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Price</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Est. Profit</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest text-right w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => (
                  <motion.tr 
                    key={product.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="group hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-6 md:px-8 py-4 md:py-5">
                      <div className="flex items-center gap-3 text-slate-800">
                        <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200">
                          <Package size={16} />
                        </div>
                        <span className="font-bold text-sm">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5">
                      <Badge variant="outline" className="rounded-full px-3 text-[9px] uppercase font-bold tracking-widest bg-white border-slate-200 text-slate-500">{product.category}</Badge>
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5">
                      <div className="flex items-center gap-3">
                        <span className={cn(
                          "text-xs md:text-sm font-black font-mono tracking-tighter",
                          product.stock <= 5 ? "text-rose-600" : "text-slate-600"
                        )}>
                          {product.stock}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5 text-right font-black text-slate-400 font-mono italic text-xs">
                      {formatCurrency(product.costPrice || 0)}
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5 text-right font-black text-slate-800 font-mono italic text-sm">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5 text-right font-black text-emerald-600 font-mono italic text-sm">
                      {formatCurrency((product.price - (product.costPrice || 0)) * product.stock)}
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5 text-right">
                      <div className="flex items-center justify-end gap-1 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-all -translate-x-1 group-hover:translate-x-0">
                        <Button size="icon" variant="ghost" className="h-8 w-8 md:h-9 md:w-9 hover:text-blue-600 hover:bg-blue-50" onClick={() => setEditingId(product.id)}>
                          <Edit3 size={14} />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 md:h-9 md:w-9 hover:text-rose-500 hover:bg-rose-50" onClick={() => handleDelete(product.id)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
