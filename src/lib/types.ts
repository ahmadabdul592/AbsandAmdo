export type Category = "perfumes" | "jallabiyas";

export interface Variant {
  label: string;
  price: number; // pence
}

export interface ProductDetail {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: Category;
  price: number;
  compareAtPrice: number | null;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  variants: Variant[];
  details: ProductDetail[];
  badge: string | null;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded" | "failed";
export type PaymentProvider = "stripe" | "test";
export type ShippingMethod = "standard" | "express";

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  name: string;
  variant: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  postcode: string;
  country: string;
  notes: string;
  subtotal: number;
  discountCode: string;
  discountAmount: number;
  shippingMethod: ShippingMethod;
  shippingAmount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: PaymentProvider;
  paymentRef: string;
  accessToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface CustomerAccount {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type ChatStatus = "bot" | "waiting" | "live" | "closed";
export type ChatSender = "customer" | "bot" | "agent" | "system";

export interface ChatSession {
  id: number;
  visitorId: string;
  name: string;
  email: string;
  status: ChatStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: number;
  sessionId: number;
  sender: ChatSender;
  body: string;
  createdAt: string;
}

export interface ChatSessionSummary extends ChatSession {
  lastMessage: string;
  lastSender: ChatSender | null;
  messageCount: number;
}

export interface Coupon {
  code: string;
  percent: number;
  active: boolean;
  minSpend: number;
}

export interface DashboardStats {
  revenue: number;
  paidOrders: number;
  totalOrders: number;
  avgOrderValue: number;
  activeProducts: number;
  lowStock: Product[];
  waitingChats: number;
  recentOrders: OrderWithItems[];
  topProducts: { name: string; image: string; units: number; revenue: number }[];
  salesByDay: { day: string; total: number }[];
}
