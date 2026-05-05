import { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'all', name: 'All Products', icon: 'LayoutGrid' },
  { id: 'tools', name: 'Tools', icon: 'Wrench' },
  { id: 'beverages', name: 'Beverages', icon: 'Coffee' },
  { id: 'electronics', name: 'Electronics', icon: 'Smartphone' },
];

export const INITIAL_PRODUCTS = [
  { id: '1', name: 'Power Drill', category: 'tools', price: 85.0, costPrice: 45.0, stock: 12 },
  { id: '2', name: 'Heavy Hammer', category: 'tools', price: 15.0, costPrice: 8.0, stock: 25 },
  { id: '3', name: 'Measuring Tape', category: 'tools', price: 5.5, costPrice: 2.1, stock: 50 },
  { id: '4', name: 'Wrench Set', category: 'tools', price: 45.0, costPrice: 22.5, stock: 8 },
  { id: '5', name: 'Safety Helmet', category: 'tools', price: 12.0, costPrice: 5.0, stock: 15 },
  { id: '6', name: 'Screwdriver Kit', category: 'tools', price: 25.0, costPrice: 10.0, stock: 20 },
];
