export type UserRole = "super_admin" | "staff_ops" | "staff_security" | "customer";

export type DeviceStatus = "available" | "inactive" | "service";
export type OrderType = "rental" | "purchase";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type RentalStatus =
  | "draft"
  | "pending_verification"
  | "approved"
  | "handover"
  | "active"
  | "overdue"
  | "completed"
  | "cancelled"
  | "rejected";
export type CommandType = "lock" | "wipe" | "sound" | "track";
export type CommandStatus = "queued" | "sent" | "completed" | "failed";

export interface Customer {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  nikKtp: string;
  ktpImgUrl: string;
  isVerified: boolean;
  creditScore: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  image?: string;
  createdAt: string;
  updatedAt: string;
  customerId?: string;
  customerVerified?: boolean;
  creditScore?: number;
}

export interface Device {
  category: string;
  id: string;
  modelName: string;
  imei: string;
  serialNumber: string;
  storageGb: number;
  batteryHealth: number;
  physicalGrade: "A" | "B+" | "B";
  status: DeviceStatus;
  pricePerDay: number;
  salePrice: number;
  sellable: boolean;
  location: string;
  rating: number;
  reviewCount: number;
  stock: number;
  color: string;
  imageUrl: string;
  mdmDeviceId: string;
  findMyStatus: "online" | "offline" | "attention";
  icloudAccountEmail: string;
  icloudConnectedAt: string;
  icloudLastSyncAt: string;
  lastLatitude: number;
  lastLongitude: number;
  mdmProfileLocked: boolean;
  geofenceStatus: "inside" | "outside" | "unknown";
}

export interface Rental {
  id: string;
  orderType: OrderType;
  customerId: string;
  deviceId: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  paymentStatus: PaymentStatus;
  isOverdue: boolean;
  status: RentalStatus;
  units: number;
  insurance: boolean;
  handoverMethod: "delivery" | "pickup";
}

export interface Review {
  id: string;
  rentalId: string;
  customerId: string;
  deviceId: string;
  rating: number;
  comment: string;
  responseFromAdmin?: string;
  createdAt: string;
}

export interface LocationLog {
  id: string;
  deviceId: string;
  lat: number;
  lng: number;
  timestamp: string;
}

export interface CommandLog {
  id: string;
  deviceId: string;
  commandType: CommandType;
  triggeredBy: string;
  timestamp: string;
  status: CommandStatus;
}

export interface Transaction {
  id: string;
  rentalId: string;
  amount: number;
  type: "payment" | "refund";
  status: "pending" | "settled" | "failed";
  gatewayRef: string;
  createdAt: string;
}

export interface DashboardMetrics {
  gmv: number;
  activeRentals: number;
  overdueUnits: number;
  verificationQueue: number;
  mdmHealthyPercent: number;
}

export interface CustomerSettings {
  customerId: string;
  whatsappEnabled: boolean;
  emailReminders: boolean;
  language: "id" | "en";
  currency: "IDR" | "USD";
  privacyMode: "standard" | "restricted";
  updatedAt: string;
}

export interface AdminSettings {
  id: "owner";
  seasonalMultiplier: number;
  lateFinePerDay: number;
  hideInactiveMdm: boolean;
  requireSecurityApproval: boolean;
  ktpAccessPolicy: "ops_only" | "admin_only";
  updatedAt: string;
}
