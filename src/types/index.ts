// ─── Pi SDK ───────────────────────────────────────────────────────────────────

export interface PiAuthResult {
  accessToken: string;
  user: { uid: string; username: string };
}

export interface PaymentInfo {
  identifier: string;
  transaction?: { txid: string; _link: string };
}

export interface PiPaymentData {
  amount:    number;
  memo:      string;
  metadata?: Record<string, unknown>;
}

// ─── Payment methods ──────────────────────────────────────────────────────────

export type PaymentMethodType =
  | 'bank_transfer' ;

  export enum PaymentMethodEnum {
  bankTransfer = 'bank_transfer',
  // opay         = 'opay',
  // palmpay      = 'palmpay',
  // kuda         = 'kuda',
  // moniepoint   = 'moniepoint',
  // cashDeposit  = 'cash_deposit',  // merged from removed PaymentAccMethodEnum
}

export interface PaymentMethodDetail {
  _id:           string;
  type:          PaymentMethodType;
  label:         string;
  accountName:   string;
  accountNumber: string;
  bankName?:     string;
  isDefault:     boolean;
  createdAt:     string;
}

export type NewPaymentMethodDetail = Omit<PaymentMethodDetail, '_id' | 'createdAt'>;

// ─── Pi Wallet Addresses ──────────────────────────────────────────────────────

export interface PiWalletAddress {
  _id:       string;
  /** G… Stellar public key, exactly 56 chars */
  address:   string;
  /** User-assigned label, e.g. "My Pi Wallet", "Trading wallet" */
  tag:       string;
  isDefault: boolean;
  createdAt: string;
}

export type NewPiWalletAddress = Omit<PiWalletAddress, '_id' | 'createdAt'>;

// ─── Wallet ───────────────────────────────────────────────────────────────────

export type TxType =
  | 'deposit' | 'deposit_charge'
  | 'escrow_lock' | 'escrow_release' | 'escrow_refund'
  | 'withdraw';

export type TxStatus = 'pending' | 'confirmed' | 'failed';

export interface WalletTransaction {
  _id:           string;
  type:          TxType;
  amount:        number;
  fee:           number;
  netAmount:     number;
  balanceBefore: number;
  balanceAfter:  number;
  status:        TxStatus;
  piPaymentId?:  string;
  piTxId?:       string;
  orderId?:      string;
  memo:          string;
  createdAt:     string;
}

export interface WalletSummary {
  piBalance:     number;
  lockedBalance: number;
  totalHeld:     number;
}

export interface DepositInfo {
  minDeposit:  number;
  feeRate:     number;
  feePercent:  string;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id:              string;
  piUid:           string;
  username:        string;
  displayName:     string;
  phone?:          string;
  kycVerified:     boolean;
  rating:          number;
  totalTrades:     number;
  completedTrades: number;
  completionRate:  number;
  piBalance:       number;
  lockedBalance:   number;
  userAccountDetails:     PaymentMethodDetail[];
  piWalletAddresses:  PiWalletAddress[];
  createdAt:          string;
  preferredCurrency: CurrencyEnum;
  /** Shows admin links only; the server checks every admin request itself */
  isAdmin?:           boolean;
  isSuperAdmin?:      boolean;
  /** Set only while suspended */
  suspendedAt?:       string;
  suspendReason?:     string;
}

export interface INotificationSettings {
  emailEnabled:    boolean,
  email:           string | undefined,
  pushEnabled:     boolean,
}

// ─── Ads ──────────────────────────────────────────────────────────────────────

export type AdType   = 'buy' | 'sell';
export type AdStatus = 'active' | 'paused' | 'completed' | 'cancelled';

export interface AdPaymentDetail {
  type:          PaymentMethodType;
  label:         string;
  accountName?:  string;
  accountNumber?: string;
  bankName?:     string;
}

export interface Ad {
  _id:             string;
  creator:         User;
  type:            AdType;
  piAmount:        number;
  availableAmount: number;
  minLimit:        number;
  maxLimit:        number;
  pricePerPi:      number;
  currency:        CurrencyEnum;
  paymentMethods:  PaymentMethodType[];
  sellerAccountDetail?:  AdPaymentDetail;
  paymentWindow:   number;
  terms?:          string;
  autoReply?:      string;
  status:          AdStatus;
  completedOrders: number;
  reservedPi:      number;
  /** Buy ads: Pi wallet address the creator receives Pi on. Only sent to the owner */
  buyerWalletAddress?: string;
  /** Set only while suspended by an admin */
  suspendedAt?:    string;
  suspendReason?:  string;
  createdAt:       string;
}

export enum AdTypeEnum {
  buy  = 'buy',
  sell = 'sell',
}

export enum AdStatusEnum {
  active    = 'active',
  paused    = 'paused',
  completed = 'completed',
  cancelled = 'cancelled',
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending' | 'payment_pending' | 'payment_sent' | 'escrow_locked'
  | 'completed' | 'disputed' | 'cancelled' | 'refunded';

export interface Escrow {
  piAmount:    number;
  status:      'pending' | 'locked' | 'releasing' | 'released' | 'refunded';
  lockedAt?:   string;
  releasedAt?: string;
  txId?:       string;
}

export interface Message {
  _id:       string;
  /** Missing on admin messages */
  sender?:   string | User;
  content:   string;
  timestamp: string;
  type:      'text' | 'system' | 'payment_proof' | 'admin';
  imageUrl?: string;
}

export interface Order {
  _id:            string;
  /** Express orders have no ad */
  ad?:            Ad;
  /** payCutoff: after this the buyer can no longer mark the order as paid */
  express?:       { trader: string; releaseDeadline?: string; payCutoff?: string };
  buyer:          User;
  seller:         User;
  piAmount:       number;
  nairaAmount:    number;
  pricePerPi:     number;
  currency:       CurrencyEnum;
  paymentMethod:  PaymentMethodType;
  sellerAccountDetail: AdPaymentDetail;
  buyerWalletAddress: string
  status:         OrderStatus;
  escrow:         Escrow;
  messages:       Message[];
  paymentDeadline?: string;
  completedAt?:   string;
  cancelledAt?:   string;
  cancelReason?:  string;
  disputeReason?: string;
  createdAt:      string;
}

// ─── Express ──────────────────────────────────────────────────────────────────

export type ExpressSide = 'buy' | 'sell';

export type ExpressMarket =
  | { currency: CurrencyEnum; open: false; reason: string }
  | {
      currency: CurrencyEnum; open: true;
      marketPrice: number; priceAt: string; buyPrice: number; sellPrice: number;
      canBuy: boolean; canSell: boolean; minPi: number; maxPi: number;
      payMinutes: number; cancelMinutes: number; releaseMinutes: number;
    };

export interface ExpressDesk {
  _id: string; currency: CurrencyEnum; available: boolean;
  accountId?: string; walletId?: string;
  completed: number; earned: number; lateCount: number; cancelled: number; lostDisputes: number;
  /** Set while switched off for repeated faults */
  stoppedAt?: string;
}
export type ExpressDeskOrder =
  Pick<Order, '_id' | 'piAmount' | 'nairaAmount' | 'currency' | 'status' | 'paymentDeadline' | 'createdAt'>
  & { buyer: string; seller: string; express: NonNullable<Order['express']> };
export interface ExpressDeskResponse { desk: ExpressDesk | null; orders: ExpressDeskOrder[] }

export interface ExpressMarketSettings { enabled: boolean; buyMargin: number; sellMargin: number; minPi: number; maxPi: number }
export type ExpressAdminMarket = ExpressMarketSettings & {
  currency: CurrencyEnum; marketPrice: number | null;
  /** pausedAt is set while a price jump away from basePrice keeps Express closed */
  basePrice?: number; pausedAt?: string;
};
export type ExpressAdminTrader = Omit<ExpressDesk, 'accountId' | 'walletId'> & {
  user: { _id: string; username: string; piBalance: number; suspendedAt?: string } | null;
};
export interface ExpressAdminResponse { markets: ExpressAdminMarket[]; traders: ExpressAdminTrader[] }

// ─── Admin disputes ───────────────────────────────────────────────────────────

export type DisputeDecision = 'release_to_buyer' | 'refund_to_seller';

/** Traders are null if their account no longer exists */
type DisputeTrader = Pick<User, 'username' | 'displayName' | 'rating' | 'totalTrades' | 'completedTrades' | 'createdAt'> & { _id: string };

export type DisputeSummary =
  Pick<Order, '_id' | 'piAmount' | 'nairaAmount' | 'currency' | 'status' | 'disputeReason' | 'createdAt'> & {
    buyer:       Pick<DisputeTrader, '_id' | 'username' | 'displayName'> | null;
    seller:      Pick<DisputeTrader, '_id' | 'username' | 'displayName'> | null;
    disputedAt?: string;
  };

export type Dispute = Omit<Order, 'ad' | 'buyer' | 'seller' | 'messages'> & {
  buyer:       DisputeTrader | null;
  seller:      DisputeTrader | null;
  messages:    (Omit<Message, 'sender'> & { sender?: string })[];
  disputedAt?: string;
  disputedBy?: string;
  disputeDecisions?: { decision: DisputeDecision; reason: string; adminUsername: string; decidedAt: string }[];
};

export interface TradeHistory {
  orders:         number;
  completed:      number;
  cancelled:      number;
  refunded:       number;
  openDisputes:   number;
  disputesRaised: number;
}

// ─── Admin users ──────────────────────────────────────────────────────────────

export type AdminUserSummary =
  Pick<User, 'username' | 'displayName' | 'createdAt' | 'completedTrades' | 'suspendedAt' | 'suspendReason'> & { _id: string };

export type AdminAd = Pick<Ad, '_id' | 'type' | 'piAmount' | 'availableAmount' | 'pricePerPi' | 'currency' | 'status'
  | 'suspendedAt' | 'suspendReason' | 'createdAt'>;

export interface AdminUserResponse {
  user: AdminUserSummary & Pick<User, 'piUid' | 'piBalance' | 'lockedBalance'> & {
    moderation?: { action: 'suspend' | 'restore'; reason?: string; adminUsername: string; at: string }[];
  };
  isAdmin: boolean;
  history: TradeHistory;
  ads:     AdminAd[];
}

export interface DisputeResponse {
  order:   Dispute;
  history: { buyer: TradeHistory | null; seller: TradeHistory | null };
}

// ─── Display helpers ──────────────────────────────────────────────────────────

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodType, string> = {
  bank_transfer: 'Bank Transfer',
  // opay:          'OPay',
  // palmpay:       'PalmPay',
  // kuda:          'Kuda Bank',
  // moniepoint:    'Moniepoint',
};

export const TX_TYPE_LABELS: Record<TxType, string> = {
  deposit:        'Deposit',
  deposit_charge: 'Deposit Fee',
  escrow_lock:    'Escrow Locked',
  escrow_release: 'Escrow Released',
  escrow_refund:  'Escrow Refunded',
  withdraw:       'Withdrawal',
};

export const TX_TYPE_COLORS: Record<TxType, string> = {
  deposit:        'text-green-400',
  deposit_charge: 'text-red-400',
  escrow_lock:    'text-yellow-400',
  escrow_release: 'text-green-400',
  escrow_refund:  'text-blue-400',
  withdraw:       'text-red-400',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending:         'Pending',
  payment_pending: 'Awaiting Payment',
  payment_sent:    'Payment Sent',
  escrow_locked:   'Escrow Locked',
  completed:       'Completed',
  disputed:        'Disputed',
  cancelled:       'Cancelled',
  refunded:        'Refunded',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending:         'text-yellow-400 bg-yellow-400/10',
  payment_pending: 'text-yellow-400 bg-yellow-400/10',
  payment_sent:    'text-blue-400 bg-blue-400/10',
  escrow_locked:   'text-orange-400 bg-orange-400/10',
  completed:       'text-green-400 bg-green-400/10',
  disputed:        'text-red-400 bg-red-400/10',
  cancelled:       'text-gray-400 bg-gray-400/10',
  refunded:        'text-gray-400 bg-gray-400/10',
};

export enum MessageTypeEnum {
  text         = 'text',
  system       = 'system',
  paymentProof = 'payment_proof',
  admin        = 'admin',
}

export enum OrderStatusEnum {
  paymentPending = 'payment_pending',  // buyer needs to send Naira
  paymentSent    = 'payment_sent',     // buyer confirmed; seller to verify & release
  completed      = 'completed',        // seller released Pi
  disputed       = 'disputed',         // either party raised a dispute
  cancelled      = 'cancelled',        // cancelled before payment sent
  refunded       = 'refunded',         // Pi returned after dispute resolution
}

export enum EscrowStatusEnum {
  pending  = 'pending',
  locked   = 'locked',
  releasing = 'releasing',
  released = 'released',
  refunded = 'refunded',
}


export enum CurrencyEnum {
  NGN = 'NGN',
  KES = 'KES',
  CFA = 'CFA',
  CDF = 'CDF',
  TZS = 'TZS',
  UGX = 'UGX',
  RWF = 'RWF',
  ETB = 'ETB',
  ZMW = 'ZMW'
}