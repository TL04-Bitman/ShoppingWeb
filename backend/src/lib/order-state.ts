export type OrderStatus =
  | 'pending_payment'
  | 'pending_shipment'
  | 'pending_receipt'
  | 'completed'
  | 'cancelled';

export type OrderAction = 'pay' | 'ship' | 'confirmReceipt' | 'cancel';

interface Transition {
  from: OrderStatus[];
  to: OrderStatus;
  timeField: 'paidAt' | 'shippedAt' | 'completedAt' | 'cancelledAt';
}

export const transitions: Record<OrderAction, Transition> = {
  pay: { from: ['pending_payment'], to: 'pending_shipment', timeField: 'paidAt' },
  ship: { from: ['pending_shipment'], to: 'pending_receipt', timeField: 'shippedAt' },
  confirmReceipt: { from: ['pending_receipt'], to: 'completed', timeField: 'completedAt' },
  cancel: { from: ['pending_payment', 'pending_shipment'], to: 'cancelled', timeField: 'cancelledAt' },
};

export function canTransition(from: OrderStatus, action: OrderAction): boolean {
  return transitions[action].from.includes(from);
}

export function getTransition(action: OrderAction): Transition {
  return transitions[action];
}

export const ORDER_STATUSES: OrderStatus[] = [
  'pending_payment',
  'pending_shipment',
  'pending_receipt',
  'completed',
  'cancelled',
];
