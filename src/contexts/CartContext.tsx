import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartLine, Product } from '@/types';
import { getProduct } from '@/data/products';
import { variantKey } from '@/utils/cart';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';

interface CartContextValue {
  items: CartLine[];
  count: number;
  selectedCount: number;
  selectedItems: CartLine[];
  selectedGoodsTotal: number;
  allGoodsTotal: number;
  addItem: (product: Product, optionIds: string[], quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  toggleSelect: (key: string) => void;
  toggleAll: (selected: boolean) => void;
  removeItem: (key: string) => void;
  removeSelected: () => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>(() =>
    readStorage<CartLine[]>(STORAGE_KEYS.cart, []).filter((line) => Boolean(getProduct(line.productId))),
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, items);
  }, [items]);

  const addItem = useCallback((product: Product, optionIds: string[], quantity = 1) => {
    const key = variantKey(product.id, optionIds);
    const safeQuantity = Math.max(1, Math.min(quantity, product.stock));
    setItems((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key
            ? {
                ...line,
                quantity: Math.min(product.stock, line.quantity + safeQuantity),
                selected: true,
              }
            : line,
        );
      }
      return [
        ...current,
        {
          key,
          productId: product.id,
          optionIds,
          quantity: safeQuantity,
          selected: true,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) =>
      current.map((line) => {
        if (line.key !== key) {
          return line;
        }
        const product = getProduct(line.productId);
        const max = product ? product.stock : 99;
        return { ...line, quantity: Math.max(1, Math.min(quantity, max)) };
      }),
    );
  }, []);

  const toggleSelect = useCallback((key: string) => {
    setItems((current) =>
      current.map((line) => (line.key === key ? { ...line, selected: !line.selected } : line)),
    );
  }, []);

  const toggleAll = useCallback((selected: boolean) => {
    setItems((current) => current.map((line) => ({ ...line, selected })));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((line) => line.key !== key));
  }, []);

  const removeSelected = useCallback(() => {
    setItems((current) => current.filter((line) => !line.selected));
  }, []);

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    let count = 0;
    let selectedCount = 0;
    let selectedGoodsTotal = 0;
    let allGoodsTotal = 0;
    items.forEach((line) => {
      const product = getProduct(line.productId);
      if (!product) {
        return;
      }
      const lineTotal = product.price * line.quantity;
      count += line.quantity;
      allGoodsTotal += lineTotal;
      if (line.selected) {
        selectedCount += line.quantity;
        selectedGoodsTotal += lineTotal;
      }
    });
    return {
      count,
      selectedCount,
      selectedGoodsTotal: Math.round(selectedGoodsTotal * 100) / 100,
      allGoodsTotal: Math.round(allGoodsTotal * 100) / 100,
    };
  }, [items]);

  const selectedItems = useMemo(() => items.filter((line) => line.selected), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ...totals,
      selectedItems,
      addItem,
      updateQuantity,
      toggleSelect,
      toggleAll,
      removeItem,
      removeSelected,
      clear,
    }),
    [
      items,
      totals,
      selectedItems,
      addItem,
      updateQuantity,
      toggleSelect,
      toggleAll,
      removeItem,
      removeSelected,
      clear,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
