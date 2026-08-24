export type UserRole = 'SUPER_ADMIN' | 'ADMIN_HO' | 'MANAGER_HO' | 'KBB_PURCHASING';

export type NavTab = 
  | 'DASHBOARD' 
  | 'MR' 
  | 'PO' 
  | 'DO' 
  | 'INVOICE' 
  | 'RETUR' 
  | 'INVENTORY' 
  | 'PROJECTS'
  | 'SUPPLIERS'
  | 'MASTER_DATA' 
  | 'AUDIT_LOG' 
  | 'USERS'
  | 'COMPANY_SETTINGS';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  username?: string;
  password?: string;
  avatar?: string;
  allowedMenus?: NavTab[];
}

export type MRStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'PO_CREATED' | 'COMPLETED';

export interface MRItem {
  id: string;
  itemCode: string;
  name: string;
  category: string;
  qty: number;
  unit: string;
  estimatedPrice: number;
  notes?: string;
}

export interface MaterialRequest {
  id: string;
  mrNumber: string;
  requestDate: string;
  requiredDate: string;
  requesterName: string;
  department: string;
  project: string;
  projectId?: string;
  projectType?: string;
  projectManpower?: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: MRStatus;
  items: MRItem[];
  purpose: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  notes?: string;
  poNumberGenerated?: string;
}

export type POStatus = 
  | 'DRAFT' 
  | 'PENDING_APPROVAL' 
  | 'APPROVED' 
  | 'SENT_TO_VENDOR' 
  | 'PARTIALLY_DELIVERED' 
  | 'DELIVERED' 
  | 'INVOICED' 
  | 'CANCELLED';

export interface POItem {
  id: string;
  itemCode: string;
  name: string;
  qty: number;
  receivedQty: number;
  unit: string;
  unitPrice: number;
  discountPercent?: number;
  totalPrice: number;
  notes?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  mrReference?: string;
  orderDate: string;
  expectedDeliveryDate: string;
  vendorId: string;
  vendorName: string;
  vendorAddress: string;
  vendorPhone: string;
  vendorEmail: string;
  vendorPic: string;
  vendorNpwp?: string;
  paymentTerms: string; // e.g. 'Net 30', 'Cash on Delivery', '50% DP, 50% On Arrival'
  shippingAddress: string;
  projectOrCostCenter: string;
  items: POItem[];
  subtotal: number;
  discountAmount: number;
  taxRate: number; // e.g. 11%
  taxAmount: number;
  shippingCost: number;
  grandTotal: number;
  currency: string;
  status: POStatus;
  preparedBy: string;
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
}

export type DOStatus = 'DRAFT' | 'IN_TRANSIT' | 'RECEIVED_FULL' | 'RECEIVED_PARTIAL' | 'REJECTED';

export interface DOItem {
  id: string;
  itemCode: string;
  name: string;
  qtyDispatched: number;
  qtyReceived: number;
  unit: string;
  condition: 'GOOD' | 'DAMAGED' | 'DEFECTIVE' | 'SHORTAGE';
  remarks?: string;
}

export interface DeliveryOrder {
  id: string;
  doNumber: string; // Surat Jalan Number e.g. SJ-2026-08-001
  poNumber: string;
  deliveryDate: string;
  receivedDate?: string;
  senderName: string;
  recipientName: string;
  recipientDepartment: string;
  driverName: string;
  vehiclePlate: string;
  warehouseDestination: string;
  items: DOItem[];
  status: DOStatus;
  receivedBy?: string;
  signatureStamp?: string;
  notes?: string;
}

export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface PaymentRecord {
  id: string;
  paymentDate: string;
  amount: number;
  paymentMethod: 'BANK_TRANSFER' | 'GIRO' | 'CASH' | 'CHEQUE';
  referenceNumber: string;
  bankName: string;
  notes?: string;
  recordedBy: string;
}

export interface InvoiceItem {
  id: string;
  itemCode: string;
  name: string;
  qty: number;
  unit: string;
  costPrice: number; // Harga Beli / HPP dari PO
  marginPercent?: number; // Nilai Margin % (dari database gudang / penyesuaian)
  sellingPrice: number; // Harga Jual satuan ke Klien
  totalPrice: number; // qty * sellingPrice
  notes?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  poNumber: string; // Satu invoice hanya berlaku untuk 1 PO
  doNumber?: string;
  
  // Tagihan Ditujukan Kepada Klien
  clientName: string;
  clientCompany?: string;
  clientAddress?: string;
  clientPhone?: string;
  clientEmail?: string;
  clientPic?: string;
  projectName?: string;

  // Info Vendor referensi PO
  vendorName: string;
  vendorBankName?: string;
  vendorBankAccount?: string;
  vendorBankHolder?: string;

  // Rekening Pembayaran PT RTI
  ourBankName?: string;
  ourBankAccount?: string;
  ourBankHolder?: string;

  invoiceDate: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate?: number; // e.g. 0.11
  taxAmount?: number;
  discountAmount?: number;
  shippingCost?: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  status: InvoiceStatus;
  payments: PaymentRecord[];
  taxInvoiceNumber?: string; // Faktur Pajak
  notes?: string;
}

export type ReturStatus = 'PENDING' | 'APPROVED' | 'ITEM_RETURNED' | 'REFUNDED_REPLACED' | 'REJECTED';

export interface ReturItem {
  id: string;
  itemCode: string;
  name: string;
  qty: number;
  unit: string;
  reason: string;
  action: 'REPLACE' | 'REFUND' | 'CREDIT_NOTE';
}

export interface Retur {
  id: string;
  returNumber: string;
  poNumber: string;
  doNumber?: string;
  vendorName: string;
  returDate: string;
  items: ReturItem[];
  reasonCategory: 'DAMAGED' | 'WRONG_SPEC' | 'EXPIRED' | 'OVER_DELIVERY';
  status: ReturStatus;
  requestedBy: string;
  approvedBy?: string;
  resolutionNotes?: string;
}

export interface StockMovement {
  id: string;
  date: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT' | 'RETURN';
  qty: number;
  balanceAfter: number;
  referenceDoc: string; // e.g. 'PO-2026-08-001', 'MR-2026-08-002', 'RT-2026-08-001'
  operator: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  itemCode: string;
  name: string;
  category: string;
  specification: string;
  unit: string;
  minStock: number;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  unitPrice: number; // Harga Beli / HPP
  marginPercent?: number; // Margin % (manual input)
  sellingPrice?: number; // Harga Jual (otomatis dihitung dari harga beli + margin)
  warehouseLocation: string; // e.g. 'Gudang Utama - Rak B2'
  lastRestocked: string;
  movements: StockMovement[];
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  category: string;
  email: string;
  phone: string;
  address: string;
  npwp: string;
  picName: string;
  picPhone: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  paymentTermDefault: string;
  rating: number;
}

export interface CustomerClient {
  id: string;
  code: string;
  name: string;
  companyType: string;
  email: string;
  phone: string;
  address: string;
  projectAssigned: string;
}

export interface Project {
  id: string;
  code: string; // Kode Project, misal: PRJ-001
  name: string; // Nama Project
  projectType: string; // Jenis Project, misal: Konstruksi Sipil, MEP, Pengadaan & Logistik, Maintenance, dll.
  manpowerCount: number; // Jumlah MP (Manpower / Tenaga Kerja)
  location?: string;
  clientName?: string;
  picName?: string; // PIC / Project Manager / Site Engineer
  picPhone?: string;
  startDate?: string;
  endDate?: string;
  status: 'ACTIVE' | 'PLANNING' | 'COMPLETED' | 'ON_HOLD';
  description?: string;
  budget?: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  module: 'MR' | 'PO' | 'DO' | 'INVOICE' | 'RETUR' | 'INVENTORY' | 'PROJECTS' | 'SUPPLIERS' | 'MASTER_DATA' | 'SYSTEM' | 'USERS';
  action: string;
  docNumber?: string;
  details: string;
}

export interface CompanyProfile {
  name: string;
  tagline: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  phoneSecondary?: string;
  fax?: string;
  email: string;
  website: string;
  npwp: string;
  nib?: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  bankSecondaryName?: string;
  bankSecondaryAccount?: string;
  bankSecondaryHolder?: string;
  directorName: string;
  directorTitle: string;
  procurementManager?: string;
  logoText: string;
  defaultTaxRate?: number;
  documentFooterNotes?: string;
}

export type PrintableDocType = 'MR' | 'PO' | 'DO' | 'INVOICE' | 'RETUR';

