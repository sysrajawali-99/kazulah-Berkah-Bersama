import {
  MaterialRequest,
  PurchaseOrder,
  DeliveryOrder,
  Invoice,
  Retur,
  InventoryItem,
  Vendor,
  CustomerClient,
  Project,
  AuditLog,
  User,
  UserRole,
  CompanyProfile,
  PaymentRecord
} from '../types';
import {
  COMPANY_PROFILE,
  INITIAL_USERS,
  INITIAL_PROJECTS,
  INITIAL_VENDORS,
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_MRS,
  INITIAL_POS,
  INITIAL_DOS,
  INITIAL_INVOICES,
  INITIAL_RETURS,
  INITIAL_AUDIT_LOGS
} from './initialData';
import { getCurrentTimestamp } from './utils';
import { 
  FIRESTORE_COLLECTIONS, 
  saveDocToFirestore, 
  deleteDocFromFirestore, 
  batchSaveToFirestore, 
  clearFirestoreCollection,
  subscribeCollection
} from './firebase';

const KEYS = {
  COMPANY: 'rajawali_company_profile',
  USERS: 'rajawali_users',
  CURRENT_USER: 'rajawali_current_user',
  PROJECTS: 'rajawali_projects',
  VENDORS: 'rajawali_vendors',
  CUSTOMERS: 'rajawali_customers',
  INVENTORY: 'rajawali_inventory',
  MRS: 'rajawali_mrs',
  POS: 'rajawali_pos',
  DOS: 'rajawali_dos',
  INVOICES: 'rajawali_invoices',
  RETURS: 'rajawali_returs',
  AUDIT_LOGS: 'rajawali_audit_logs',
};

// Automatic cleanup of legacy mock/sample data
const CLEAN_VERSION_KEY = 'rajawali_zero_data_v1';
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const isCleaned = localStorage.getItem(CLEAN_VERSION_KEY);
    if (!isCleaned) {
      localStorage.removeItem(KEYS.VENDORS);
      localStorage.removeItem(KEYS.CUSTOMERS);
      localStorage.removeItem(KEYS.INVENTORY);
      localStorage.removeItem(KEYS.MRS);
      localStorage.removeItem(KEYS.POS);
      localStorage.removeItem(KEYS.DOS);
      localStorage.removeItem(KEYS.INVOICES);
      localStorage.removeItem(KEYS.RETURS);
      localStorage.removeItem(KEYS.AUDIT_LOGS);
      localStorage.setItem(CLEAN_VERSION_KEY, 'true');
    }
  } catch {
    // Ignore in SSR
  }
}

function getLocal<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);
    return (parsed !== null && parsed !== undefined) ? parsed : fallback;
  } catch (err) {
    console.error(`Error loading key ${key}:`, err);
    return fallback;
  }
}

function setLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error saving key ${key}:`, err);
  }
}

export const StorageService = {
  getCompany: (): CompanyProfile => getLocal(KEYS.COMPANY, COMPANY_PROFILE),
  getCompanyProfile: (): CompanyProfile => getLocal(KEYS.COMPANY, COMPANY_PROFILE),
  saveCompany: (data: CompanyProfile) => {
    setLocal(KEYS.COMPANY, data);
    saveDocToFirestore('company', { id: 'main_profile', ...data }).catch(() => {});
  },
  saveCompanyProfile: (data: CompanyProfile) => {
    setLocal(KEYS.COMPANY, data);
    saveDocToFirestore('company', { id: 'main_profile', ...data }).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'SYSTEM',
      action: 'UPDATE_COMPANY_PROFILE',
      details: `Super Admin memperbarui konfigurasi & profil legalitas perusahaan: ${data.name}`
    });
  },

  getUsers: (): User[] => {
    const raw = getLocal<User[]>(KEYS.USERS, INITIAL_USERS);
    const validRoles: UserRole[] = ['SUPER_ADMIN', 'ADMIN_HO', 'MANAGER_HO', 'KBB_PURCHASING'];
    return raw.map((u, idx) => {
      let role = u.role;
      if (!validRoles.includes(role)) {
        if ((role as any) === 'ADMIN') role = 'SUPER_ADMIN';
        else if ((role as any) === 'PROCUREMENT') role = 'KBB_PURCHASING';
        else if ((role as any) === 'DIRECTOR') role = 'MANAGER_HO';
        else role = 'ADMIN_HO';
      }
      
      const defaultPassword = role === 'SUPER_ADMIN' ? 'superadmin123' : 'admin123';
      const defaultUsername = u.email ? u.email.split('@')[0] : `user${idx + 1}`;

      return {
        ...u,
        name: u.name || `User ${idx + 1}`,
        role,
        password: u.password || defaultPassword,
        username: u.username || defaultUsername
      };
    });
  },
  saveUsers: (users: User[]) => {
    setLocal(KEYS.USERS, users);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.USERS, users).catch(() => {});
  },
  getCurrentUser: (): User => {
    const stored = getLocal<User | null>(KEYS.CURRENT_USER, null);
    const users = StorageService.getUsers();
    if (stored) {
      const matched = users.find(u => u.id === stored.id);
      if (matched) return matched;
    }
    return users[0] || INITIAL_USERS[0];
  },
  setCurrentUser: (userIdOrUser: string | User) => {
    if (typeof userIdOrUser === 'string') {
      const users = StorageService.getUsers();
      const match = users.find(u => u.id === userIdOrUser) || users[0] || INITIAL_USERS[0];
      setLocal(KEYS.CURRENT_USER, match);
    } else {
      const users = StorageService.getUsers();
      const match = users.find(u => u.id === userIdOrUser.id) || userIdOrUser;
      setLocal(KEYS.CURRENT_USER, match);
    }
  },
  addUser: (userData: Omit<User, 'id'>): User => {
    const users = StorageService.getUsers();
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`
    };
    const updated = [...users, newUser];
    StorageService.saveUsers(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.USERS, newUser).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'USERS',
      action: 'ADD_USER',
      docNumber: newUser.name,
      details: `Menambahkan pengguna baru: ${newUser.name} (${newUser.role})`
    });
    return newUser;
  },
  updateUser: (user: User): User => {
    const users = StorageService.getUsers();
    const updated = users.map(u => u.id === user.id ? { ...u, ...user } : u);
    StorageService.saveUsers(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.USERS, user).catch(() => {});
    const current = StorageService.getCurrentUser();
    if (current.id === user.id) {
      setLocal(KEYS.CURRENT_USER, { ...current, ...user });
    }
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: user.name,
      role: user.role,
      module: 'USERS',
      action: 'UPDATE_USER',
      docNumber: user.name,
      details: `Memperbarui data & nama pengguna: ${user.name} (${user.role})`
    });
    return user;
  },
  deleteUser: (userId: string): boolean => {
    const users = StorageService.getUsers();
    const target = users.find(u => u.id === userId);
    const updated = users.filter(u => u.id !== userId);
    StorageService.saveUsers(updated);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.USERS, userId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'USERS',
      action: 'DELETE_USER',
      docNumber: target?.name || userId,
      details: `Menghapus pengguna: ${target?.name || userId}`
    });
    return true;
  },

  // PROJECTS (SETUP PROJECT)
  getProjects: (): Project[] => getLocal(KEYS.PROJECTS, INITIAL_PROJECTS),
  saveProjects: (data: Project[]) => {
    setLocal(KEYS.PROJECTS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.PROJECTS, data).catch(() => {});
  },
  saveProject: (project: Omit<Project, 'id'>): Project => {
    const projects = StorageService.getProjects();
    const count = projects.length + 1;
    const autoCode = project.code?.trim() || `PRJ-${String(count).padStart(3, '0')}`;
    const newProject: Project = {
      ...project,
      code: autoCode,
      id: `prj-${Date.now()}`
    };
    StorageService.saveProjects([newProject, ...projects]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.PROJECTS, newProject).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PROJECTS',
      action: 'ADD_PROJECT',
      docNumber: newProject.code,
      details: `Menambahkan Setup Proyek Baru: ${newProject.name} (Jenis: ${newProject.projectType}, Manpower: ${newProject.manpowerCount} MP)`
    });
    return newProject;
  },
  updateProject: (project: Project): Project => {
    const projects = StorageService.getProjects();
    const updated = projects.map(p => p.id === project.id ? project : p);
    StorageService.saveProjects(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.PROJECTS, project).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PROJECTS',
      action: 'UPDATE_PROJECT',
      docNumber: project.code,
      details: `Memperbarui Setup Proyek: ${project.name} (Jenis: ${project.projectType}, Manpower: ${project.manpowerCount} MP)`
    });
    return project;
  },
  deleteProject: (projectId: string): boolean => {
    const projects = StorageService.getProjects();
    const target = projects.find(p => p.id === projectId);
    const remaining = projects.filter(p => p.id !== projectId);
    StorageService.saveProjects(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.PROJECTS, projectId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PROJECTS',
      action: 'DELETE_PROJECT',
      docNumber: target?.code || target?.name || projectId,
      details: `Menghapus Setup Proyek: ${target?.name || projectId}`
    });
    return true;
  },

  // VENDORS / SUPPLIERS
  getVendors: (): Vendor[] => getLocal(KEYS.VENDORS, INITIAL_VENDORS),
  saveVendors: (data: Vendor[]) => {
    setLocal(KEYS.VENDORS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.VENDORS, data).catch(() => {});
  },
  saveVendor: (vendor: Omit<Vendor, 'id'>): Vendor => {
    const vendors = StorageService.getVendors();
    const newVendor: Vendor = {
      ...vendor,
      id: `vnd-${Date.now()}`
    };
    StorageService.saveVendors([newVendor, ...vendors]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.VENDORS, newVendor).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MASTER_DATA',
      action: 'ADD_VENDOR',
      docNumber: newVendor.code || newVendor.name,
      details: `Menambahkan vendor rekanan baru: ${newVendor.name} (PIC: ${newVendor.picName || '-'}, Telp: ${newVendor.picPhone || '-'})`
    });
    return newVendor;
  },
  updateVendor: (vendor: Vendor): Vendor => {
    const vendors = StorageService.getVendors();
    const updated = vendors.map(v => v.id === vendor.id ? vendor : v);
    StorageService.saveVendors(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.VENDORS, vendor).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MASTER_DATA',
      action: 'UPDATE_VENDOR',
      docNumber: vendor.code || vendor.name,
      details: `Memperbarui data vendor supplier: ${vendor.name} (PIC: ${vendor.picName || '-'}, Telp: ${vendor.picPhone || '-'})`
    });
    return vendor;
  },
  deleteVendor: (vendorId: string) => {
    const vendors = StorageService.getVendors();
    const target = vendors.find(v => v.id === vendorId);
    const remaining = vendors.filter(v => v.id !== vendorId);
    StorageService.saveVendors(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.VENDORS, vendorId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MASTER_DATA',
      action: 'DELETE_VENDOR',
      docNumber: target?.name || vendorId,
      details: `Menghapus data vendor rekanan: ${target?.name || vendorId}`
    });
  },

  // CUSTOMERS / CLIENTS
  getCustomers: (): CustomerClient[] => getLocal(KEYS.CUSTOMERS, INITIAL_CUSTOMERS),
  saveCustomers: (data: CustomerClient[]) => {
    setLocal(KEYS.CUSTOMERS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.CUSTOMERS, data).catch(() => {});
  },
  saveCustomer: (customer: Omit<CustomerClient, 'id'>): CustomerClient => {
    const customers = StorageService.getCustomers();
    const newCustomer: CustomerClient = {
      ...customer,
      id: `cli-${Date.now()}`
    };
    StorageService.saveCustomers([newCustomer, ...customers]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.CUSTOMERS, newCustomer).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MASTER_DATA',
      action: 'ADD_CUSTOMER',
      docNumber: newCustomer.code || newCustomer.name,
      details: `Menambahkan klien proyek: ${newCustomer.name}`
    });
    return newCustomer;
  },
  updateCustomer: (customer: CustomerClient): CustomerClient => {
    const customers = StorageService.getCustomers();
    const updated = customers.map(c => c.id === customer.id ? customer : c);
    StorageService.saveCustomers(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.CUSTOMERS, customer).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MASTER_DATA',
      action: 'UPDATE_CUSTOMER',
      docNumber: customer.code || customer.name,
      details: `Memperbarui data klien proyek: ${customer.name}`
    });
    return customer;
  },
  deleteCustomer: (customerId: string) => {
    const customers = StorageService.getCustomers();
    const target = customers.find(c => c.id === customerId);
    const remaining = customers.filter(c => c.id !== customerId);
    StorageService.saveCustomers(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.CUSTOMERS, customerId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MASTER_DATA',
      action: 'DELETE_CUSTOMER',
      docNumber: target?.name || customerId,
      details: `Menghapus data klien: ${target?.name || customerId}`
    });
  },

  // INVENTORY
  getInventory: (): InventoryItem[] => getLocal(KEYS.INVENTORY, INITIAL_INVENTORY),
  saveInventory: (data: InventoryItem[]) => {
    setLocal(KEYS.INVENTORY, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.INVENTORY, data).catch(() => {});
  },
  saveInventoryItem: (item: Omit<InventoryItem, 'id' | 'movements'>): InventoryItem => {
    const inventory = StorageService.getInventory();
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}`,
      movements: [
        {
          id: `mov-${Date.now()}`,
          date: getCurrentTimestamp(),
          type: 'IN',
          qty: item.currentStock,
          balanceAfter: item.currentStock,
          referenceDoc: 'INITIAL_STOCK',
          operator: StorageService.getCurrentUser().name,
          notes: 'Pencatatan saldo awal katalog SKU'
        }
      ]
    };
    StorageService.saveInventory([newItem, ...inventory]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.INVENTORY, newItem).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVENTORY',
      action: 'ADD_SKU',
      docNumber: newItem.itemCode,
      details: `Menambahkan katalog SKU: ${newItem.name}`
    });
    return newItem;
  },
  saveInventoryItems: (items: Omit<InventoryItem, 'id' | 'movements'>[]): InventoryItem[] => {
    const inventory = StorageService.getInventory();
    const now = Date.now();
    const newItems: InventoryItem[] = items.map((item, idx) => ({
      ...item,
      id: `inv-${now}-${idx}`,
      movements: [
        {
          id: `mov-${now}-${idx}`,
          date: getCurrentTimestamp(),
          type: 'IN',
          qty: item.currentStock,
          balanceAfter: item.currentStock,
          referenceDoc: 'CSV_IMPORT',
          operator: StorageService.getCurrentUser().name,
          notes: 'Impor massal dari CSV'
        }
      ]
    }));
    StorageService.saveInventory([...newItems, ...inventory]);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.INVENTORY, newItems).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVENTORY',
      action: 'BULK_IMPORT_SKU',
      docNumber: `CSV-${newItems.length}-ITEMS`,
      details: `Mengimpor massal ${newItems.length} item material ke inventaris gudang via CSV`
    });
    return newItems;
  },
  adjustInventoryStock: (
    itemId: string,
    adjustmentOrType: any,
    qty?: number,
    referenceDoc?: string,
    operator?: string,
    notes?: string
  ): InventoryItem | null => {
    const inventory = StorageService.getInventory();
    const itemIndex = inventory.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return null;

    const item = inventory[itemIndex];
    let newStock = item.currentStock;

    let adjType: 'IN' | 'OUT' | 'ADJUSTMENT' = 'ADJUSTMENT';
    let adjQty = 0;
    let adjRef = referenceDoc || 'STOCK_ADJUST';
    let adjNotes = notes || 'Penyesuaian stok manual';

    if (typeof adjustmentOrType === 'object') {
      adjType = adjustmentOrType.type;
      adjQty = adjustmentOrType.qty;
      adjRef = adjustmentOrType.referenceDoc || adjRef;
      adjNotes = adjustmentOrType.notes || adjNotes;
    } else {
      adjType = adjustmentOrType;
      adjQty = qty || 0;
    }

    if (adjType === 'IN') {
      newStock += adjQty;
    } else if (adjType === 'OUT') {
      newStock = Math.max(0, newStock - adjQty);
    } else if (adjType === 'ADJUSTMENT') {
      newStock = adjQty;
    }

    const newMovement = {
      id: `mov-${Date.now()}`,
      date: getCurrentTimestamp(),
      type: adjType,
      qty: adjQty,
      balanceAfter: newStock,
      referenceDoc: adjRef,
      operator: operator || StorageService.getCurrentUser().name,
      notes: adjNotes
    };

    const updatedItem: InventoryItem = {
      ...item,
      currentStock: newStock,
      availableStock: Math.max(0, newStock - item.reservedStock),
      movements: [newMovement, ...(item.movements || [])]
    };

    inventory[itemIndex] = updatedItem;
    StorageService.saveInventory(inventory);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.INVENTORY, updatedItem).catch(() => {});

    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: operator || StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVENTORY',
      action: `STOCK_${adjType}`,
      docNumber: item.itemCode,
      details: `Penyesuaian stok ${item.name} (${adjType} ${adjQty} ${item.unit}), Saldo akhir: ${newStock}`
    });

    return updatedItem;
  },
  updateInventoryItem: (item: InventoryItem): InventoryItem => {
    const inventory = StorageService.getInventory();
    const updated = inventory.map(i => i.id === item.id ? item : i);
    StorageService.saveInventory(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.INVENTORY, item).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVENTORY',
      action: 'UPDATE_SKU',
      docNumber: item.itemCode,
      details: `Super Admin memperbarui data material SKU: ${item.name} (${item.itemCode})`
    });
    return item;
  },
  deleteInventoryItem: (itemId: string): boolean => {
    const inventory = StorageService.getInventory();
    const target = inventory.find(i => i.id === itemId);
    const remaining = inventory.filter(i => i.id !== itemId);
    StorageService.saveInventory(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.INVENTORY, itemId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVENTORY',
      action: 'DELETE_SKU',
      docNumber: target?.itemCode || itemId,
      details: `Super Admin menghapus data material SKU: ${target?.name || itemId}`
    });
    return true;
  },

  // MATERIAL REQUEST (MR)
  getMRs: (): MaterialRequest[] => getLocal(KEYS.MRS, INITIAL_MRS),
  saveMRs: (data: MaterialRequest[]) => {
    setLocal(KEYS.MRS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.MRS, data).catch(() => {});
  },
  saveMR: (mrData: Omit<MaterialRequest, 'id'> | MaterialRequest): MaterialRequest => {
    if ('id' in mrData && mrData.id) {
      const mrs = StorageService.getMRs();
      const updated = mrs.map(m => m.id === mrData.id ? { ...m, ...mrData } : m);
      StorageService.saveMRs(updated);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, mrData as MaterialRequest).catch(() => {});
      return mrData as MaterialRequest;
    }
    return StorageService.createMR(mrData as Omit<MaterialRequest, 'id' | 'mrNumber' | 'status'>);
  },
  updateMRStatus: (mrId: string, status: any, approvedBy?: string): MaterialRequest | null => {
    const mrs = StorageService.getMRs();
    const mr = mrs.find(m => m.id === mrId);
    if (!mr) return null;

    mr.status = status;
    if (status === 'APPROVED') {
      mr.approvedBy = approvedBy || StorageService.getCurrentUser().name;
      mr.approvedAt = getCurrentTimestamp();
    }
    StorageService.saveMRs(mrs);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, mr).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: approvedBy || StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MR',
      action: `UPDATE_STATUS_${status}`,
      docNumber: mr.mrNumber,
      details: `Mengubah status MR ${mr.mrNumber} menjadi ${status}`
    });
    return mr;
  },
  createMR: (mrData: Omit<MaterialRequest, 'id' | 'mrNumber' | 'status'>): MaterialRequest => {
    const mrs = StorageService.getMRs();
    const count = mrs.length + 1;
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const mrNumber = `MR-${year}-${month}-${String(count).padStart(3, '0')}`;

    const newMR: MaterialRequest = {
      ...mrData,
      id: `mr-${Date.now()}`,
      mrNumber,
      status: 'PENDING_APPROVAL'
    };

    StorageService.saveMRs([newMR, ...mrs]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, newMR).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MR',
      action: 'CREATE_MR',
      docNumber: newMR.mrNumber,
      details: `Membuat Material Request baru untuk proyek ${newMR.project} (${newMR.items.length} item)`
    });

    return newMR;
  },
  approveMR: (mrId: string): MaterialRequest | null => {
    const mrs = StorageService.getMRs();
    const mr = mrs.find(m => m.id === mrId);
    if (!mr) return null;

    const user = StorageService.getCurrentUser();
    mr.status = 'APPROVED';
    mr.approvedBy = user.name;
    mr.approvedAt = getCurrentTimestamp();

    StorageService.saveMRs(mrs);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, mr).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: user.name,
      role: user.role,
      module: 'MR',
      action: 'APPROVE_MR',
      docNumber: mr.mrNumber,
      details: `Menyetujui Material Request ${mr.mrNumber} (${mr.items.length} item)`
    });

    return mr;
  },
  rejectMR: (mrId: string, reason: string): MaterialRequest | null => {
    const mrs = StorageService.getMRs();
    const mr = mrs.find(m => m.id === mrId);
    if (!mr) return null;

    const user = StorageService.getCurrentUser();
    mr.status = 'REJECTED';
    mr.rejectionReason = reason;

    StorageService.saveMRs(mrs);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, mr).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: user.name,
      role: user.role,
      module: 'MR',
      action: 'REJECT_MR',
      docNumber: mr.mrNumber,
      details: `Menolak Material Request ${mr.mrNumber}: ${reason}`
    });

    return mr;
  },
  updateMR: (mr: MaterialRequest): MaterialRequest => {
    const mrs = StorageService.getMRs();
    const updated = mrs.map(m => m.id === mr.id ? mr : m);
    StorageService.saveMRs(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, mr).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MR',
      action: 'UPDATE_MR',
      docNumber: mr.mrNumber,
      details: `Super Admin memperbarui data transaksi Material Request ${mr.mrNumber} (Proyek: ${mr.project})`
    });
    return mr;
  },
  deleteMR: (mrId: string): boolean => {
    const mrs = StorageService.getMRs();
    const target = mrs.find(m => m.id === mrId);
    const remaining = mrs.filter(m => m.id !== mrId);
    StorageService.saveMRs(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.MRS, mrId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'MR',
      action: 'DELETE_MR',
      docNumber: target?.mrNumber || mrId,
      details: `Super Admin menghapus permanen Material Request ${target?.mrNumber || mrId} (Proyek: ${target?.project || '-'})`
    });
    return true;
  },

  // PURCHASE ORDER (PO)
  getPOs: (): PurchaseOrder[] => getLocal(KEYS.POS, INITIAL_POS),
  savePOs: (data: PurchaseOrder[]) => {
    setLocal(KEYS.POS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.POS, data).catch(() => {});
  },
  savePO: (poData: Omit<PurchaseOrder, 'id'> | PurchaseOrder): PurchaseOrder => {
    if ('id' in poData && poData.id) {
      const pos = StorageService.getPOs();
      const updated = pos.map(p => p.id === poData.id ? { ...p, ...poData } : p);
      StorageService.savePOs(updated);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, poData as PurchaseOrder).catch(() => {});
      return poData as PurchaseOrder;
    }
    return StorageService.createPO(poData as Omit<PurchaseOrder, 'id' | 'poNumber' | 'status'>);
  },
  updatePOStatus: (poId: string, status: any, approvedBy?: string): PurchaseOrder | null => {
    const pos = StorageService.getPOs();
    const po = pos.find(p => p.id === poId);
    if (!po) return null;

    po.status = status;
    if (status === 'APPROVED') {
      po.approvedBy = approvedBy || StorageService.getCurrentUser().name;
      po.approvedAt = getCurrentTimestamp();
    }
    StorageService.savePOs(pos);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, po).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: approvedBy || StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PO',
      action: `UPDATE_STATUS_${status}`,
      docNumber: po.poNumber,
      details: `Mengubah status PO ${po.poNumber} menjadi ${status}`
    });
    return po;
  },
  createPO: (poData: Omit<PurchaseOrder, 'id' | 'poNumber' | 'status'>): PurchaseOrder => {
    const pos = StorageService.getPOs();
    const count = pos.length + 1;
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const poNumber = `PO-${year}-${month}-${String(count).padStart(3, '0')}`;

    const newPO: PurchaseOrder = {
      ...poData,
      id: `po-${Date.now()}`,
      poNumber,
      status: 'APPROVED'
    };

    StorageService.savePOs([newPO, ...pos]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, newPO).catch(() => {});

    // Update source MR status if referenced
    if (newPO.mrReference) {
      const mrs = StorageService.getMRs();
      const sourceMR = mrs.find(m => m.mrNumber === newPO.mrReference);
      if (sourceMR) {
        sourceMR.status = 'PO_CREATED';
        sourceMR.poNumberGenerated = newPO.poNumber;
        StorageService.saveMRs(mrs);
        saveDocToFirestore(FIRESTORE_COLLECTIONS.MRS, sourceMR).catch(() => {});
      }
    }

    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PO',
      action: 'CREATE_PO',
      docNumber: newPO.poNumber,
      details: `Menerbitkan Purchase Order ${newPO.poNumber} ke ${newPO.vendorName} total Rp ${newPO.grandTotal.toLocaleString('id-ID')}`
    });

    return newPO;
  },
  approvePO: (poId: string): PurchaseOrder | null => {
    const pos = StorageService.getPOs();
    const po = pos.find(p => p.id === poId);
    if (!po) return null;

    const user = StorageService.getCurrentUser();
    po.status = 'APPROVED';
    po.approvedBy = user.name;
    po.approvedAt = getCurrentTimestamp();

    StorageService.savePOs(pos);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, po).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: user.name,
      role: user.role,
      module: 'PO',
      action: 'APPROVE_PO',
      docNumber: po.poNumber,
      details: `Otorisasi & persetujuan final PO ${po.poNumber} senilai Rp ${po.grandTotal.toLocaleString('id-ID')}`
    });

    return po;
  },
  updatePO: (po: PurchaseOrder): PurchaseOrder => {
    const pos = StorageService.getPOs();
    const updated = pos.map(p => p.id === po.id ? po : p);
    StorageService.savePOs(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, po).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PO',
      action: 'UPDATE_PO',
      docNumber: po.poNumber,
      details: `Super Admin memperbarui data Purchase Order ${po.poNumber} (Vendor: ${po.vendorName})`
    });
    return po;
  },
  deletePO: (poId: string): boolean => {
    const pos = StorageService.getPOs();
    const target = pos.find(p => p.id === poId);
    const remaining = pos.filter(p => p.id !== poId);
    StorageService.savePOs(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.POS, poId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'PO',
      action: 'DELETE_PO',
      docNumber: target?.poNumber || poId,
      details: `Super Admin menghapus permanen Purchase Order ${target?.poNumber || poId} (Vendor: ${target?.vendorName || '-'})`
    });
    return true;
  },

  // DELIVERY ORDER / SURAT JALAN (DO)
  getDOs: (): DeliveryOrder[] => getLocal(KEYS.DOS, INITIAL_DOS),
  saveDOs: (data: DeliveryOrder[]) => {
    setLocal(KEYS.DOS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.DOS, data).catch(() => {});
  },
  saveDO: (doData: Omit<DeliveryOrder, 'id'> | DeliveryOrder): DeliveryOrder => {
    if ('id' in doData && doData.id) {
      const dos = StorageService.getDOs();
      const updated = dos.map(d => d.id === doData.id ? { ...d, ...doData } : d);
      StorageService.saveDOs(updated);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.DOS, doData as DeliveryOrder).catch(() => {});
      return doData as DeliveryOrder;
    }
    return StorageService.createDO(doData as Omit<DeliveryOrder, 'id'>);
  },
  updateDOStatus: (doId: string, status: any, receivedBy?: string): DeliveryOrder | null => {
    const dos = StorageService.getDOs();
    const doDoc = dos.find(d => d.id === doId);
    if (!doDoc) return null;

    doDoc.status = status;
    if (status === 'RECEIVED_FULL' || status === 'RECEIVED_PARTIAL') {
      doDoc.receivedBy = receivedBy || StorageService.getCurrentUser().name;
      doDoc.receivedDate = getCurrentTimestamp();
    }
    StorageService.saveDOs(dos);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.DOS, doDoc).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: receivedBy || StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'DO',
      action: `UPDATE_STATUS_${status}`,
      docNumber: doDoc.doNumber,
      details: `Mengonfirmasi status Surat Jalan ${doDoc.doNumber} menjadi ${status}`
    });
    return doDoc;
  },
  createDO: (doData: Omit<DeliveryOrder, 'id'>): DeliveryOrder => {
    const dos = StorageService.getDOs();
    const newDO: DeliveryOrder = {
      ...doData,
      id: `do-${Date.now()}`
    };

    StorageService.saveDOs([newDO, ...dos]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.DOS, newDO).catch(() => {});

    // Update PO received status
    const pos = StorageService.getPOs();
    const targetPO = pos.find(p => p.poNumber === newDO.poNumber);
    if (targetPO) {
      newDO.items.forEach(doi => {
        const poi = targetPO.items.find(p => p.itemCode === doi.itemCode);
        if (poi) {
          poi.receivedQty = (poi.receivedQty || 0) + (doi.qtyReceived || 0);
        }
      });
      const allFullyReceived = targetPO.items.every(item => item.receivedQty >= item.qty);
      targetPO.status = allFullyReceived ? 'DELIVERED' : 'PARTIALLY_DELIVERED';
      StorageService.savePOs(pos);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, targetPO).catch(() => {});
    }

    // Auto-update inventory stock
    const inventory = StorageService.getInventory();
    newDO.items.forEach(doi => {
      const invItem = inventory.find(i => i.itemCode === doi.itemCode);
      if (invItem && doi.qtyReceived > 0) {
        invItem.currentStock += doi.qtyReceived;
        invItem.availableStock += doi.qtyReceived;
        invItem.movements = [
          {
            id: `mov-${Date.now()}-${doi.itemCode}`,
            date: getCurrentTimestamp(),
            type: 'IN',
            qty: doi.qtyReceived,
            balanceAfter: invItem.currentStock,
            referenceDoc: newDO.doNumber,
            operator: StorageService.getCurrentUser().name,
            notes: `Penerimaan barang dari Surat Jalan ${newDO.doNumber} (PO ${newDO.poNumber})`
          },
          ...(invItem.movements || [])
        ];
      }
    });
    StorageService.saveInventory(inventory);

    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'DO',
      action: 'RECEIVE_GOODS',
      docNumber: newDO.doNumber,
      details: `Menerima Surat Jalan ${newDO.doNumber} pengiriman PO ${newDO.poNumber}`
    });

    return newDO;
  },
  updateDO: (doDoc: DeliveryOrder): DeliveryOrder => {
    const dos = StorageService.getDOs();
    const updated = dos.map(d => d.id === doDoc.id ? doDoc : d);
    StorageService.saveDOs(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.DOS, doDoc).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'DO',
      action: 'UPDATE_DO',
      docNumber: doDoc.doNumber,
      details: `Super Admin memperbarui Surat Jalan ${doDoc.doNumber} (PO: ${doDoc.poNumber})`
    });
    return doDoc;
  },
  deleteDO: (doId: string): boolean => {
    const dos = StorageService.getDOs();
    const target = dos.find(d => d.id === doId);
    const remaining = dos.filter(d => d.id !== doId);
    StorageService.saveDOs(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.DOS, doId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'DO',
      action: 'DELETE_DO',
      docNumber: target?.doNumber || doId,
      details: `Super Admin menghapus permanen Surat Jalan ${target?.doNumber || doId} (PO: ${target?.poNumber || '-'})`
    });
    return true;
  },

  // INVOICES & PAYMENTS
  getInvoices: (): Invoice[] => getLocal(KEYS.INVOICES, INITIAL_INVOICES),
  saveInvoices: (data: Invoice[]) => {
    setLocal(KEYS.INVOICES, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.INVOICES, data).catch(() => {});
  },
  saveInvoice: (invData: Omit<Invoice, 'id'> | Invoice): Invoice => {
    if ('id' in invData && invData.id) {
      const invoices = StorageService.getInvoices();
      const updated = invoices.map(i => i.id === invData.id ? { ...i, ...invData } : i);
      StorageService.saveInvoices(updated);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.INVOICES, invData as Invoice).catch(() => {});
      return invData as Invoice;
    }
    return StorageService.createInvoice(invData as any);
  },
  createInvoice: (invData: Omit<Invoice, 'id' | 'paidAmount' | 'balanceDue' | 'status' | 'payments'>): Invoice => {
    const invoices = StorageService.getInvoices();
    const newInvoice: Invoice = {
      ...invData,
      id: `inv-${Date.now()}`,
      paidAmount: 0,
      balanceDue: invData.totalAmount,
      status: 'UNPAID',
      payments: []
    };

    StorageService.saveInvoices([newInvoice, ...invoices]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.INVOICES, newInvoice).catch(() => {});

    // Update PO status to INVOICED
    const pos = StorageService.getPOs();
    const targetPO = pos.find(p => p.poNumber === newInvoice.poNumber);
    if (targetPO) {
      targetPO.status = 'INVOICED';
      StorageService.savePOs(pos);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.POS, targetPO).catch(() => {});
    }

    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVOICE',
      action: 'CREATE_INVOICE',
      docNumber: newInvoice.invoiceNumber,
      details: `Menerbitkan Invoice ${newInvoice.invoiceNumber} ditujukan ke Klien ${newInvoice.clientName || 'Klien'} (PO: ${newInvoice.poNumber}) total Rp ${newInvoice.totalAmount.toLocaleString('id-ID')}`
    });

    return newInvoice;
  },
  recordPayment: (invoiceId: string, paymentData: Omit<PaymentRecord, 'id'>): Invoice | null => {
    const invoices = StorageService.getInvoices();
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return null;

    const newPayment: PaymentRecord = {
      ...paymentData,
      id: `pay-${Date.now()}`
    };

    inv.payments = [...inv.payments, newPayment];
    inv.paidAmount += paymentData.amount;
    inv.balanceDue = Math.max(0, inv.totalAmount - inv.paidAmount);

    if (inv.balanceDue === 0) {
      inv.status = 'PAID';
    } else if (inv.paidAmount > 0) {
      inv.status = 'PARTIAL';
    }

    StorageService.saveInvoices(invoices);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.INVOICES, inv).catch(() => {});

    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVOICE',
      action: 'PAYMENT_RECORD',
      docNumber: inv.invoiceNumber,
      details: `Mencatat pembayaran Rp ${paymentData.amount.toLocaleString('id-ID')} untuk ${inv.invoiceNumber} (Sisa: Rp ${inv.balanceDue.toLocaleString('id-ID')})`
    });

    return inv;
  },
  updateInvoice: (invoice: Invoice): Invoice => {
    const invoices = StorageService.getInvoices();
    const updated = invoices.map(i => i.id === invoice.id ? invoice : i);
    StorageService.saveInvoices(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.INVOICES, invoice).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVOICE',
      action: 'UPDATE_INVOICE',
      docNumber: invoice.invoiceNumber,
      details: `Super Admin memperbarui data Faktur Tagihan ${invoice.invoiceNumber} (Klien: ${invoice.clientName})`
    });
    return invoice;
  },
  deleteInvoice: (invoiceId: string): boolean => {
    const invoices = StorageService.getInvoices();
    const target = invoices.find(i => i.id === invoiceId);
    const remaining = invoices.filter(i => i.id !== invoiceId);
    StorageService.saveInvoices(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.INVOICES, invoiceId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'INVOICE',
      action: 'DELETE_INVOICE',
      docNumber: target?.invoiceNumber || invoiceId,
      details: `Super Admin menghapus permanen Faktur Tagihan ${target?.invoiceNumber || invoiceId} (Klien: ${target?.clientName || '-'})`
    });
    return true;
  },

  // RETUR / RETURN OF GOODS
  getReturs: (): Retur[] => getLocal(KEYS.RETURS, INITIAL_RETURS),
  saveReturs: (data: Retur[]) => {
    setLocal(KEYS.RETURS, data);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.RETURS, data).catch(() => {});
  },
  saveRetur: (returData: Omit<Retur, 'id'> | Retur): Retur => {
    if ('id' in returData && returData.id) {
      const returs = StorageService.getReturs();
      const updated = returs.map(r => r.id === returData.id ? { ...r, ...returData } : r);
      StorageService.saveReturs(updated);
      saveDocToFirestore(FIRESTORE_COLLECTIONS.RETURS, returData as Retur).catch(() => {});
      return returData as Retur;
    }
    return StorageService.createRetur(returData as Omit<Retur, 'id' | 'returNumber' | 'status'>);
  },
  updateReturStatus: (returId: string, status: any): Retur | null => {
    const returs = StorageService.getReturs();
    const retur = returs.find(r => r.id === returId);
    if (!retur) return null;

    retur.status = status;
    StorageService.saveReturs(returs);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.RETURS, retur).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'RETUR',
      action: `UPDATE_STATUS_${status}`,
      docNumber: retur.returNumber,
      details: `Mengubah status Berita Acara Retur ${retur.returNumber} menjadi ${status}`
    });
    return retur;
  },
  createRetur: (returData: Omit<Retur, 'id' | 'returNumber' | 'status'>): Retur => {
    const returs = StorageService.getReturs();
    const count = returs.length + 1;
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const returNumber = `RT-${year}-${month}-${String(count).padStart(3, '0')}`;

    const newRetur: Retur = {
      ...returData,
      id: `rt-${Date.now()}`,
      returNumber,
      status: 'PENDING'
    };

    StorageService.saveReturs([newRetur, ...returs]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.RETURS, newRetur).catch(() => {});

    // Decrease inventory if defective items are taken out
    const inventory = StorageService.getInventory();
    newRetur.items.forEach(item => {
      const invItem = inventory.find(i => i.itemCode === item.itemCode);
      if (invItem && invItem.currentStock >= item.qty) {
        invItem.currentStock -= item.qty;
        invItem.availableStock = Math.max(0, invItem.availableStock - item.qty);
        invItem.movements = [
          {
            id: `mov-${Date.now()}-${item.itemCode}`,
            date: getCurrentTimestamp(),
            type: 'RETURN',
            qty: item.qty,
            balanceAfter: invItem.currentStock,
            referenceDoc: newRetur.returNumber,
            operator: StorageService.getCurrentUser().name,
            notes: `Retur pengembalian barang ke vendor ${newRetur.vendorName}: ${item.reason}`
          },
          ...(invItem.movements || [])
        ];
      }
    });
    StorageService.saveInventory(inventory);

    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'RETUR',
      action: 'CREATE_RETUR',
      docNumber: newRetur.returNumber,
      details: `Membuat formulir retur barang ${newRetur.returNumber} ke ${newRetur.vendorName}`
    });

    return newRetur;
  },
  updateRetur: (retur: Retur): Retur => {
    const returs = StorageService.getReturs();
    const updated = returs.map(r => r.id === retur.id ? retur : r);
    StorageService.saveReturs(updated);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.RETURS, retur).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'RETUR',
      action: 'UPDATE_RETUR',
      docNumber: retur.returNumber,
      details: `Super Admin memperbarui Berita Acara Retur ${retur.returNumber} (Vendor: ${retur.vendorName})`
    });
    return retur;
  },
  deleteRetur: (returId: string): boolean => {
    const returs = StorageService.getReturs();
    const target = returs.find(r => r.id === returId);
    const remaining = returs.filter(r => r.id !== returId);
    StorageService.saveReturs(remaining);
    deleteDocFromFirestore(FIRESTORE_COLLECTIONS.RETURS, returId).catch(() => {});
    StorageService.addAuditLog({
      timestamp: getCurrentTimestamp(),
      user: StorageService.getCurrentUser().name,
      role: StorageService.getCurrentUser().role,
      module: 'RETUR',
      action: 'DELETE_RETUR',
      docNumber: target?.returNumber || returId,
      details: `Super Admin menghapus permanen Berita Acara Retur ${target?.returNumber || returId} (Vendor: ${target?.vendorName || '-'})`
    });
    return true;
  },

  // AUDIT LOGS
  getAuditLogs: (): AuditLog[] => getLocal(KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS),
  saveAuditLogs: (logs: AuditLog[]) => {
    setLocal(KEYS.AUDIT_LOGS, logs);
    batchSaveToFirestore(FIRESTORE_COLLECTIONS.AUDIT_LOGS, logs).catch(() => {});
  },
  addAuditLog: (log: Omit<AuditLog, 'id'>) => {
    const logs = StorageService.getAuditLogs();
    const newLog: AuditLog = {
      ...log,
      id: `log-${Date.now()}`
    };
    StorageService.saveAuditLogs([newLog, ...logs]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.AUDIT_LOGS, newLog).catch(() => {});
  },

  // AUTHENTICATION SESSION
  getAuthSession: (): { isAuthenticated: boolean; user: User } => {
    const session = getLocal<{ isAuthenticated: boolean; userId: string } | null>('rajawali_auth_session', null);
    const users = StorageService.getUsers();
    if (session && session.isAuthenticated) {
      const user = users.find(u => u.id === session.userId) || users[0] || INITIAL_USERS[0];
      return { isAuthenticated: true, user };
    }
    return { isAuthenticated: false, user: users[0] || INITIAL_USERS[0] };
  },
  setAuthSession: (userOrId: User | string) => {
    const userId = typeof userOrId === 'string' ? userOrId : userOrId.id;
    setLocal('rajawali_auth_session', { isAuthenticated: true, userId });
    StorageService.setCurrentUser(userId);
  },
  clearAuthSession: () => {
    localStorage.removeItem('rajawali_auth_session');
  },

  // RESET TOTAL DATA TO BLANK (SUPER ADMIN ONLY)
  resetToBlankDatabase: async () => {
    const users = StorageService.getUsers();
    const superAdmin = users.find(u => u.role === 'SUPER_ADMIN') || INITIAL_USERS[0];
    localStorage.clear();
    setLocal(KEYS.COMPANY, COMPANY_PROFILE);
    setLocal(KEYS.USERS, INITIAL_USERS);
    setLocal(KEYS.CURRENT_USER, superAdmin);
    
    // Clear Firestore collections
    await Promise.allSettled([
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.PROJECTS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.VENDORS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.CUSTOMERS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.INVENTORY),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.MRS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.POS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.DOS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.INVOICES),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.RETURS),
      clearFirestoreCollection(FIRESTORE_COLLECTIONS.AUDIT_LOGS),
    ]);

    setLocal(KEYS.PROJECTS, []);
    setLocal(KEYS.VENDORS, []);
    setLocal(KEYS.CUSTOMERS, []);
    setLocal(KEYS.INVENTORY, []);
    setLocal(KEYS.MRS, []);
    setLocal(KEYS.POS, []);
    setLocal(KEYS.DOS, []);
    setLocal(KEYS.INVOICES, []);
    setLocal(KEYS.RETURS, []);

    const initialBlankLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: getCurrentTimestamp(),
      user: superAdmin.name,
      role: 'SUPER_ADMIN',
      module: 'SYSTEM',
      action: 'RESET_TOTAL_BLANK',
      docNumber: 'DATABASE-PURGE',
      details: 'Super Admin melakukan Reset Total Database: Seluruh transaksi & inventaris dikosongkan (Zero Data).'
    };
    setLocal(KEYS.AUDIT_LOGS, [initialBlankLog]);
    saveDocToFirestore(FIRESTORE_COLLECTIONS.AUDIT_LOGS, initialBlankLog).catch(() => {});
    setLocal('rajawali_auth_session', { isAuthenticated: true, userId: superAdmin.id });
  },

  /**
   * Setup Real-time Firestore Synchronizer
   * Automatically keeps local state synchronized across multiple users and tabs in real-time!
   */
  subscribeToAllCollections: (onSync: () => void) => {
    const unsubscribes: (() => void)[] = [];

    // Sync Company Profile
    unsubscribes.push(
      subscribeCollection<any>('company', (items) => {
        const found = items.find(i => i.id === 'main_profile') || items[0];
        if (found) {
          const { id, ...compData } = found;
          setLocal(KEYS.COMPANY, compData);
          onSync();
        }
      })
    );

    // Sync Users
    unsubscribes.push(
      subscribeCollection<User>(FIRESTORE_COLLECTIONS.USERS, (items) => {
        if (items.length > 0) {
          setLocal(KEYS.USERS, items);
          onSync();
        }
      })
    );

    // Sync Projects (Setup Project)
    unsubscribes.push(
      subscribeCollection<Project>(FIRESTORE_COLLECTIONS.PROJECTS, (items) => {
        setLocal(KEYS.PROJECTS, items);
        onSync();
      })
    );

    // Sync Vendors
    unsubscribes.push(
      subscribeCollection<Vendor>(FIRESTORE_COLLECTIONS.VENDORS, (items) => {
        setLocal(KEYS.VENDORS, items);
        onSync();
      })
    );

    // Sync Customers
    unsubscribes.push(
      subscribeCollection<CustomerClient>(FIRESTORE_COLLECTIONS.CUSTOMERS, (items) => {
        setLocal(KEYS.CUSTOMERS, items);
        onSync();
      })
    );

    // Sync Inventory
    unsubscribes.push(
      subscribeCollection<InventoryItem>(FIRESTORE_COLLECTIONS.INVENTORY, (items) => {
        setLocal(KEYS.INVENTORY, items);
        onSync();
      })
    );

    // Sync Material Requests
    unsubscribes.push(
      subscribeCollection<MaterialRequest>(FIRESTORE_COLLECTIONS.MRS, (items) => {
        setLocal(KEYS.MRS, items);
        onSync();
      })
    );

    // Sync Purchase Orders
    unsubscribes.push(
      subscribeCollection<PurchaseOrder>(FIRESTORE_COLLECTIONS.POS, (items) => {
        setLocal(KEYS.POS, items);
        onSync();
      })
    );

    // Sync Delivery Orders
    unsubscribes.push(
      subscribeCollection<DeliveryOrder>(FIRESTORE_COLLECTIONS.DOS, (items) => {
        setLocal(KEYS.DOS, items);
        onSync();
      })
    );

    // Sync Invoices
    unsubscribes.push(
      subscribeCollection<Invoice>(FIRESTORE_COLLECTIONS.INVOICES, (items) => {
        setLocal(KEYS.INVOICES, items);
        onSync();
      })
    );

    // Sync Returs
    unsubscribes.push(
      subscribeCollection<Retur>(FIRESTORE_COLLECTIONS.RETURS, (items) => {
        setLocal(KEYS.RETURS, items);
        onSync();
      })
    );

    // Sync Audit Logs
    unsubscribes.push(
      subscribeCollection<AuditLog>(FIRESTORE_COLLECTIONS.AUDIT_LOGS, (items) => {
        if (items.length > 0) {
          setLocal(KEYS.AUDIT_LOGS, items);
          onSync();
        }
      })
    );

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  },

  exportDatabaseJSON: (): string => {
    const fullBackup = {
      exportedAt: new Date().toISOString(),
      company: StorageService.getCompany(),
      projects: StorageService.getProjects(),
      vendors: StorageService.getVendors(),
      customers: StorageService.getCustomers(),
      inventory: StorageService.getInventory(),
      mrs: StorageService.getMRs(),
      pos: StorageService.getPOs(),
      dos: StorageService.getDOs(),
      invoices: StorageService.getInvoices(),
      returs: StorageService.getReturs(),
      auditLogs: StorageService.getAuditLogs(),
    };
    return JSON.stringify(fullBackup, null, 2);
  },

  importDatabaseJSON: (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.company) StorageService.saveCompany(parsed.company);
      if (parsed.projects) StorageService.saveProjects(parsed.projects);
      if (parsed.vendors) StorageService.saveVendors(parsed.vendors);
      if (parsed.customers) StorageService.saveCustomers(parsed.customers);
      if (parsed.inventory) StorageService.saveInventory(parsed.inventory);
      if (parsed.mrs) StorageService.saveMRs(parsed.mrs);
      if (parsed.pos) StorageService.savePOs(parsed.pos);
      if (parsed.dos) StorageService.saveDOs(parsed.dos);
      if (parsed.invoices) StorageService.saveInvoices(parsed.invoices);
      if (parsed.returs) StorageService.saveReturs(parsed.returs);
      if (parsed.auditLogs) StorageService.saveAuditLogs(parsed.auditLogs);
      return true;
    } catch (e) {
      console.error("Failed to import database JSON:", e);
      return false;
    }
  }
};
