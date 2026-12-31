export type RoleCode =
  | 'CUSTOMER'
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'SUPPORT'
  | 'AUDITOR'
  | 'OWNER'
  | 'LOCATION_MANAGER'
  | 'CASHIER'
  | 'SALES_STAFF'
  | 'INVENTORY_MANAGER'
  | 'WAREHOUSE_STAFF'
  | 'CATALOGUE_MANAGER'
  | 'ACCOUNTANT'
  | 'DELIVERY_PERSONNEL';

export type ScopeType = 'PLATFORM' | 'BUSINESS' | 'LOCATION';

export type ArtworkId =
  | 'strawberries'
  | 'avocado'
  | 'chicken'
  | 'carrots'
  | 'butter'
  | 'rice'
  | 'apples'
  | 'salmon'
  | 'broccoli'
  | 'onions'
  | 'potatoes'
  | 'ginger'
  | 'beef'
  | 'bananas'
  | 'oranges'
  | 'cucumbers'
  | 'bread'
  | 'cleaning'
  | 'mealplan';

export type CategoryId =
  | 'all'
  | 'vegetables'
  | 'dairy'
  | 'breads'
  | 'seafood'
  | 'pantry'
  | 'meat'
  | 'fruits'
  | 'services';

/** Real backend DTO for `/api/v1/businesses`. */
export interface BusinessDto {
  id: number;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  approvalStatus?: string | null;
  businessStatus?: string | null;
  currencyCode?: string | null;
  approvedByUserId?: number | null;
  jurisdictionId?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export type Business = BusinessDto;

/** Real backend DTO for `/api/v1/product-categories`. */
export interface ProductCategoryDto {
  id: number;
  parentId?: number | null;
  name: string;
  slug: string;
  sortOrder?: number | null;
  active?: boolean | null;
  imageUrl?: string | null;
  deletedAt?: string | null;
}

export type ProductCategory = ProductCategoryDto;

/** Real backend recursive DTO for `/api/v1/product-categories/tree`. */
export interface CategoryTreeNode {
  id: number;
  name: string;
  slug: string;
  parentId?: number | null;
  sortOrder?: number | null;
  active?: boolean | null;
  children: CategoryTreeNode[];
}

/** Real backend DTO for `/api/v1/products`. */
export interface ProductDto {
  id: number;
  businessId: number;
  categoryId: number;
  subcategoryId?: number | null;
  brandId?: number | null;
  unitOfMeasureId?: number | null;
  productTypeId?: number | null;
  taxClassId?: number | null;
  name: string;
  slug: string;
  description?: string | null;
  status?: string | null;
  visible?: boolean | null;
  inventoryTrackingMode?: string | null;
  complianceStatus?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export type Product = ProductDto;

export interface SavedAddress {
  id: string;
  userId: string;
  label: string;
  areaId: string;
  areaName: string;
  district: string;
  streetAddress: string;
  isDefault?: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  targetView?: AppView;
}

export interface Membership {
  id: string;
  userId: string;
  scopeType: ScopeType;
  role: RoleCode;
  businessId?: string;
  businessName?: string;
  locationId?: string;
  locationName?: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  verified: boolean;
  twoFactorEnabled: boolean;
  memberships: Membership[];
}

export interface ActiveContext {
  scopeType: ScopeType;
  role: RoleCode;
  businessId?: string;
  businessName?: string;
  locationId?: string;
  locationName?: string;
  selectedAt: string;
}

export interface CartItem {
  productSlug: string;
  productName: string;
  businessName?: string;
  quantity: number;
}

export interface DeliveryArea {
  id: string;
  name: string;
  district: string;
  feePaisa: number;
  freeOverPaisa: number;
  etaLabel: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountPaisa: number;
  minSpendPaisa: number;
  platformSharePct: number;
  businessSharePct: number;
  active: boolean;
}

export type OrderStatus =
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'PICKING'
  | 'PACKED'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderLine {
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  sku: string;
  quantity: number;
  unitPricePaisa: number;
  promoDiscountPaisa: number;
  taxPaisa: number;
  lineTotalPaisa: number;
  returnWindowDays: number;
}

export interface CustomerOrder {
  id: string;
  idempotencyKey: string;
  customerUserId: string;
  customerName: string;
  businessId: string;
  businessName: string;
  locationId?: string;
  locationName?: string;
  channel: 'MARKETPLACE' | 'OWN_STORE' | 'POS';
  status: OrderStatus;
  fulfilmentType: 'DELIVERY' | 'PICKUP';
  deliveryArea: string;
  deliveryAddress: string;
  pickupCode?: string;
  paymentMethod: 'COD' | 'ONLINE' | 'CASH' | 'CARD' | 'MOBILE';
  paymentStatus: 'PENDING_COD' | 'PAID' | 'UNKNOWN';
  listSubtotalPaisa: number;
  itemPromoPaisa: number;
  couponCode?: string;
  couponDiscountPaisa: number;
  couponPlatformFundedPaisa: number;
  couponBusinessFundedPaisa: number;
  taxPaisa: number;
  deliveryFeePaisa: number;
  deliveryWaivedPaisa: number;
  commissionPaisa: number;
  totalPaisa: number;
  lines: OrderLine[];
  placedAt: string;
  deliveredAt?: string;
  reservationExpiresAt?: string;
  returnRequested?: boolean;
  returnStatus?: string;
}

export interface BusinessApplication {
  id: string;
  applicantUserId: string;
  applicantName: string;
  businessName: string;
  categoryScope: string;
  licenseNo: string;
  jurisdiction: string;
  currency: 'BDT';
  riskLevel: 'NORMAL' | 'HIGH_RISK';
  riskReason?: string;
  status: 'PENDING_ADMIN' | 'PENDING_SUPER_ADMIN' | 'ACTIVE' | 'REJECTED';
  adminReviewerId?: string;
  adminReviewerName?: string;
  adminReviewedAt?: string;
  superAdminReviewerId?: string;
  superAdminReviewerName?: string;
  superAdminReviewedAt?: string;
  rejectionReason?: string;
  submittedAt: string;
}

export interface ApprovalItem {
  id: string;
  type: 'DISCOUNT_OVERRIDE' | 'STOCK_ADJUSTMENT' | 'REFUND_TIER';
  businessId: string;
  locationName: string;
  requesterId: string;
  requesterName: string;
  title: string;
  detail: string;
  amountPaisa: number;
  requiredTier: 'LOCATION_MANAGER' | 'OWNER' | 'MANAGER_PLUS_OWNER';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approverName?: string;
  createdAt: string;
  decidedAt?: string;
}

export interface StockMovement {
  id: string;
  businessId: string;
  locationName: string;
  sku: string;
  productName: string;
  lotCode: string;
  type: 'RECEIPT' | 'SALE_ISSUE' | 'ADJUSTMENT' | 'RESERVATION';
  qtyDelta: number;
  valuePaisa: number;
  actor: string;
  createdAt: string;
}

export interface CodRecord {
  id: string;
  orderId: string;
  businessId: string;
  riderName: string;
  deliveryType: 'INTERNAL_DM' | 'CARRIER';
  collectiblePaisa: number;
  collectedPaisa: number;
  fieldDeductionPaisa: 0; // Finance 4A invariant: always zero
  deliveryFeePaisa: number;
  dmSharePaisa: number;
  ownerSharePaisa: number;
  status: 'COLLECTED' | 'HANDED_OVER' | 'RECONCILED' | 'SHORTAGE';
  receiverName?: string;
  reconcilerName?: string;
  shortagePaisa: number;
  updatedAt: string;
}

export interface SettlementLine {
  id: string;
  businessId: string;
  periodLabel: string;
  orderId: string;
  channel: 'MARKETPLACE' | 'OWN_STORE' | 'POS';
  grossSalesPaisa: number;
  commissionPaisa: number;
  couponAdjustmentPaisa: number;
  deliveryNetPaisa: number;
  netPayablePaisa: number;
  disputeStatus: 'NONE' | 'HELD' | 'RESOLVED';
  disputeReason?: string;
  disputeRaisedAt?: string;
  paidStatus: 'SCHEDULED' | 'HELD' | 'PAID';
}

export interface PosSession {
  id: string;
  businessId: string;
  locationId: string;
  locationName: string;
  cashierId: string;
  cashierName: string;
  openingFloatPaisa: number;
  cashSalesPaisa: number;
  cardSalesPaisa: number;
  mobileSalesPaisa: number;
  status: 'OPEN' | 'CLOSED_VARIANCE_PENDING' | 'CLOSED';
  countedCashPaisa?: number;
  variancePaisa?: number;
  openedAt: string;
  closedAt?: string;
}

export interface OfflineQueuedSale {
  id: string;
  idempotencyKey: string;
  sequence: number;
  totalPaisa: number;
  itemCount: number;
  createdAt: string;
  synced: boolean;
}

export interface HeldPosSale {
  id: string;
  label: string;
  items: { productSlug: string; quantity: number }[];
  manualDiscountPaisa: number;
  heldAt: string;
}

export interface AuditEntry {
  id: string;
  sequence: number;
  timestamp: string;
  actor: string;
  role: string;
  businessId?: string;
  action: string;
  entity: string;
  detail: string;
  prevHash: string;
  recordHash: string;
}

export type AppView = 'home' | 'categories' | 'about' | 'shop' | 'vendors' | 'orders' | 'wishlist' | 'profile' | 'workspace';
export type WorkspaceTab =
  | 'overview'
  | 'pos'
  | 'approvals'
  | 'businesses'
  | 'inventory'
  | 'cod'
  | 'audit';
