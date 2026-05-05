import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, ShoppingCart, Trash2, CreditCard, Banknote, ListFilter } from 'lucide-react';
import { Product, CartItem, Sale } from '../types';
import { CATEGORIES } from '../constants';
import { cn, formatCurrency } from '../lib/utils';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Badge } from './Badge';
import { motion, AnimatePresence } from 'motion/react';
import { db, collection, onSnapshot, addDoc, doc, updateDoc, OperationType, handleFirestoreError } from '../services/firebase';
import { useFirebase } from '../context/FirebaseContext';

export function POSView() {
  const { user } = useFirebase();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [amountPaid, setAmountPaid] = useState<string>('');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prods);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    });

    return () => unsubscribe();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, activeCategory]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const prod = products.find(p => p.id === productId);
        const newQty = item.quantity + delta;
        
        if (newQty <= 0) return { ...item, quantity: 0 };
        if (prod && newQty > prod.stock) return item;
        
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.15; // VAT updated to 15% to match UI
  const total = subtotal + tax;

  useEffect(() => {
    setAmountPaid(total.toFixed(2));
  }, [total]);

  const handleCheckout = async (method: 'cash' | 'card' | 'debt') => {
    if (!user) return;
    setIsCheckingOut(true);
    
    const paid = method === 'debt' ? 0 : parseFloat(amountPaid) || total;
    const debtValue = method === 'debt' ? total : Math.max(0, total - paid);

    try {
      // 1. Save Sale
      const saleData: Omit<Sale, 'id'> = {
        items: cart,
        total,
        paidAmount: paid,
        debt: debtValue,
        cashierId: user.uid,
        cashierName: user.displayName || 'Unknown',
        createdAt: Date.now(),
        paymentMethod: method
      };

      await addDoc(collection(db, 'sales'), saleData);

      // 2. Update Stocks
      for (const item of cart) {
        const productRef = doc(db, 'products', item.id);
        const product = products.find(p => p.id === item.id);
        if (product) {
          await updateDoc(productRef, {
            stock: product.stock - item.quantity
          });
        }
      }

      setCart([]);
      alert(`Checkout successful! Payment methods: ${method}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'sales/products');
      alert('Checkout failed. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="flex h-full flex-col md:flex-row gap-0 md:gap-8 p-4 md:p-8 overflow-hidden bg-[#F8FAFC]">
      {/* Products Section */}
      <div className="flex flex-1 flex-col gap-6 md:gap-8 overflow-hidden">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-800">Menu</h1>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{activeCategory === 'all' ? 'All Items' : activeCategory}</p>
            </div>
            <button 
              onClick={() => setIsCartOpen(true)}
              className="md:hidden relative h-12 w-12 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center justify-center text-blue-600"
            >
              <ShoppingCart size={24} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
            <div className="relative w-full md:w-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                placeholder="Search menu..." 
                className="bg-white border border-slate-200 rounded-full pl-10 pr-6 py-2.5 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:max-w-md pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all whitespace-nowrap cursor-pointer",
                    activeCategory === cat.id 
                      ? "bg-blue-600 text-white shadow-md shadow-blue-200" 
                      : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar no-scrollbar">
          <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3 xl:grid-cols-4 pb-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ y: -4 }}
                  onClick={() => addToCart(product)}
                  className="cursor-pointer group"
                >
                  <Card className="flex h-full flex-col p-4 md:p-5 transition-all hover:shadow-xl hover:border-blue-200 border-slate-200 bg-white group rounded-2xl md:rounded-[32px]">
                    <div className="mb-4 md:mb-5 aspect-square rounded-xl md:rounded-2xl bg-slate-50 flex items-center justify-center p-4 transition-colors group-hover:bg-blue-50 relative overflow-hidden">
                      <div className="absolute top-2 right-2">
                        <Badge variant={product.stock > 0 ? 'default' : 'error'} className="bg-white/90 backdrop-blur-xs text-[9px] px-2 py-0.5">
                          {product.stock > 0 ? `${product.stock}` : 'OUT'}
                        </Badge>
                      </div>
                      <div className="flex h-12 w-12 md:h-16 md:w-16 items-center justify-center rounded-full bg-white shadow-sm transition-transform group-hover:scale-110 group-hover:rotate-12">
                        <span className="text-2xl md:text-3xl">☕</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm md:text-base leading-tight group-hover:text-blue-600 transition-colors truncate">{product.name}</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{product.category}</p>
                      
                      <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                        <span className="text-base md:text-lg font-black text-blue-600 font-mono tracking-tighter">{formatCurrency(product.price)}</span>
                        <div className="h-8 w-8 md:h-9 md:w-9 rounded-lg md:rounded-xl bg-slate-900 text-white flex items-center justify-center transition-all group-hover:bg-blue-600 group-hover:scale-110">
                          <Plus size={16} />
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Cart Container (Responsive) */}
      <AnimatePresence>
        {(isCartOpen || window.innerWidth >= 768) && (
          <motion.aside 
            initial={window.innerWidth < 768 ? { x: '100%' } : false}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              "fixed inset-y-0 right-0 z-[60] w-full md:relative md:flex md:w-96 bg-white border-l border-slate-200 flex-col shadow-2xl md:rounded-l-[40px] overflow-hidden",
              !isCartOpen && "hidden md:flex"
            )}
          >
            <div className="p-6 md:p-8 pb-4 md:pb-6 flex items-center justify-between border-b border-slate-50">
              <div className="flex flex-col">
                <span className="text-slate-400 text-[9px] uppercase font-bold tracking-widest">Current Order</span>
                <span className="text-lg md:text-xl font-black text-slate-800">Checkout</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center font-bold text-blue-600 shadow-inner">
                  {cart.length}
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="md:hidden h-10 w-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-500"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 space-y-4 md:space-y-6 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center space-y-4 opacity-50">
                  <div className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <ShoppingCart size={32} strokeWidth={1} />
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Your cart is empty</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center gap-3 md:gap-4 group"
                    >
                      <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl bg-slate-50 flex items-center justify-center text-lg md:text-xl shrink-0 border border-slate-100 uppercase font-black text-slate-400">
                        {item.name.slice(0, 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs md:text-sm font-bold text-slate-800 truncate">{item.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-500 font-bold hover:bg-slate-200">-</button>
                          <span className="text-[10px] font-black text-slate-900 w-4 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-500 font-bold hover:bg-slate-200">+</button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="text-xs md:text-sm font-black text-slate-800 font-mono italic">{formatCurrency(item.price * item.quantity)}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-8 w-8 p-0 text-slate-300 hover:text-rose-500 rounded-full"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </motion.div>
                  ))}</AnimatePresence>
              )}
            </div>

            <div className="p-6 md:p-8 bg-slate-50/50 backdrop-blur-xl space-y-4 md:space-y-6 border-t border-slate-100">
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>VAT (15%)</span>
                  <span className="font-mono">{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between text-xl md:text-2xl font-black text-slate-900 pt-4 border-t border-slate-200">
                  <span>Total</span>
                  <span className="font-mono italic">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Amount Paid</label>
                  <div className="relative">
                    <Banknote className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input 
                      type="number"
                      step="0.01"
                      className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition-all font-mono text-sm"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    className="py-3 md:py-4 border border-slate-300 rounded-xl md:rounded-2xl text-[10px] font-bold uppercase tracking-widest text-slate-700 flex items-center justify-center gap-2 bg-white hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                    disabled={cart.length === 0 || isCheckingOut}
                    onClick={() => handleCheckout('cash')}
                  >
                    <Banknote size={16} />
                    Paid Cash
                  </button>
                  <button 
                    className="py-3 md:py-4 border border-slate-300 rounded-xl md:rounded-2xl text-[10px] font-bold uppercase tracking-widest text-slate-700 flex items-center justify-center gap-2 bg-white hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                    disabled={cart.length === 0 || isCheckingOut}
                    onClick={() => handleCheckout('card')}
                  >
                    <CreditCard size={16} />
                    Card
                  </button>
                </div>
                
                <button 
                  className={cn(
                    "w-full py-3 md:py-4 border border-rose-200 rounded-xl md:rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50",
                    parseFloat(amountPaid) < total ? "bg-rose-50 text-rose-600 border-rose-300" : "bg-white text-slate-400"
                  )}
                  disabled={cart.length === 0 || isCheckingOut || parseFloat(amountPaid) >= total}
                  onClick={() => handleCheckout('debt')}
                >
                  <ListFilter size={16} />
                  Record as Debt
                </button>
              </div>

              <Button 
                className="w-full h-14 md:h-16 text-base md:text-lg font-black tracking-widest uppercase shadow-lg shadow-blue-200 rounded-xl md:rounded-2xl"
                disabled={cart.length === 0 || isCheckingOut}
                onClick={() => handleCheckout('cash')}
              >
                {isCheckingOut ? 'Wait...' : 'Complete Sale'}
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
