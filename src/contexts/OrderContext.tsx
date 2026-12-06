import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  Address,
  Order,
  OrderItem,
  OrderStatus,
  TimelineKey,
} from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { calcShipping, type DeliveryMethod } from '@/utils/shipping';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';

interface CreateOrderInput {
  items: OrderItem[];
  address: Address;
  delivery: DeliveryMethod;
  payment: 'online' | 'cod';
  note?: string;
}

interface OrderContextValue {
  orders: Order[];
  createOrder: (input: CreateOrderInput) => Order | null;
  cancelOrder: (id: string) => void;
  payOrder: (id: string) => void;
  shipOrder: (id: string) => void;
  confirmReceipt: (id: string) => void;
  getOrder: (id: string | undefined) => Order | undefined;
}

const OrderContext = createContext<OrderContextValue | null>(null);

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function buildOrderId(existing: Order[]): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  let id = '';
  do {
    const random = String(Math.floor(100000 + Math.random() * 900000));
    id = `HYG${datePart}${random}`;
  } while (existing.some((order) => order.id === id));
  return id;
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>(() => readStorage<Order[]>(STORAGE_KEYS.orders, []));

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  const createOrder = useCallback(
    (input: CreateOrderInput): Order | null => {
      if (!user || input.items.length === 0) {
        return null;
      }
      const goodsTotal = roundMoney(
        input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
      );
      const shippingFee = calcShipping(input.delivery, goodsTotal);
      const now = new Date().toISOString();
      const order: Order = {
        id: buildOrderId(orders),
        account: user.account,
        createdAt: now,
        status: input.payment === 'online' ? 'pending_payment' : 'pending_shipment',
        items: input.items,
        goodsTotal,
        shippingFee,
        total: roundMoney(goodsTotal + shippingFee),
        address: input.address,
        delivery: input.delivery,
        payment: input.payment,
        note: input.note?.trim() || undefined,
        timeline: [{ key: 'created', at: now }],
      };
      setOrders((current) => [order, ...current]);
      return order;
    },
    [orders, user],
  );

  const transition = useCallback(
    (id: string, from: OrderStatus[], to: OrderStatus, key: TimelineKey) => {
      setOrders((current) =>
        current.map((order) => {
          if (order.id !== id || !from.includes(order.status)) {
            return order;
          }
          return {
            ...order,
            status: to,
            timeline: [...order.timeline, { key, at: new Date().toISOString() }],
          };
        }),
      );
    },
    [],
  );

  const cancelOrder = useCallback(
    (id: string) => transition(id, ['pending_payment', 'pending_shipment'], 'cancelled', 'cancelled'),
    [transition],
  );
  const payOrder = useCallback(
    (id: string) => transition(id, ['pending_payment'], 'pending_shipment', 'paid'),
    [transition],
  );
  const shipOrder = useCallback(
    (id: string) => transition(id, ['pending_shipment'], 'pending_receipt', 'shipped'),
    [transition],
  );
  const confirmReceipt = useCallback(
    (id: string) => transition(id, ['pending_receipt'], 'completed', 'completed'),
    [transition],
  );

  const getOrder = useCallback(
    (id: string | undefined) => (id ? orders.find((order) => order.id === id) : undefined),
    [orders],
  );

  const value = useMemo<OrderContextValue>(
    () => ({
      orders,
      createOrder,
      cancelOrder,
      payOrder,
      shipOrder,
      confirmReceipt,
      getOrder,
    }),
    [orders, createOrder, cancelOrder, payOrder, shipOrder, confirmReceipt, getOrder],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders(): OrderContextValue {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used inside OrderProvider');
  }
  return context;
}
