export type UserRole = "vendor" | "customer" | "rider" | "admin";

export type OrderStatus =
  | "pending"
  | "finding_rider"
  | "rider_assigned"
  | "in_transit"
  | "delivered"
  | "cancelled";

export type PackageType = "small" | "medium" | "bulk" | "fragile";
export type VehicleType = "motorcycle" | "bicycle" | "van";
export type Zone = "Abeokuta" | "Ijebu Ode" | "Lagos" | "Ibadan" | "Remo";
export type RadiusKm = 5 | 10 | 15 | 20;

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isApproved: boolean;
  createdAt: string;
}

export interface Vendor {
  id: string;
  userId: string;
  storeName: string;
  address: string;
  zone: Zone;
  isActive: boolean;
}

export interface Customer {
  id: string;
  userId: string;
  address: string;
  zone: Zone;
}

export interface Rider {
  id: string;
  userId: string;
  zone: Zone;
  vehicleType: VehicleType;
  vehicleReg: string;
  isAvailable: boolean;
  rating: number;
  totalTrips: number;
}

export interface Order {
  id: string;
  vendorId: string;
  customerId: string;
  riderId?: string;
  status: OrderStatus;
  packageType: PackageType;
  radiusKm: RadiusKm;
  pickupAddress: string;
  dropAddress: string;
  deliveryFee: number;
  distance: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalVendors: number;
  totalCustomers: number;
  totalRiders: number;
  totalOrders: number;
  todayOrders: number;
  pendingApprovals: number;
  deliveredToday: number;
  revenueToday: number;
  ordersByZone: { zone: string; count: number }[];
  recentUsers: (User & { password?: undefined })[];
  pendingUsers: (User & { password?: undefined })[];
}

export interface VendorMeResponse {
  vendor: Vendor;
  stats: {
    totalOrders: number;
    todayOrders: number;
    todayRevenue: number;
    activeOrders: number;
  };
}

export const DELIVERY_FEES: Record<RadiusKm, { min: number; max: number }> = {
  5: { min: 200, max: 350 },
  10: { min: 400, max: 600 },
  15: { min: 650, max: 900 },
  20: { min: 950, max: 1400 },
};

export const ZONES: Zone[] = ["Abeokuta", "Ijebu Ode", "Lagos", "Ibadan", "Remo"];
