import React, { useState, useEffect } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Save, 
  AlertTriangle, 
  ShieldAlert, 
  FileText, 
  ShoppingCart, 
  Truck, 
  Receipt, 
  RotateCcw, 
  Boxes, 
  Check, 
  Building2, 
  DollarSign, 
  Calendar, 
  User as UserIcon,
  Layers,
  Lock
} from 'lucide-react';
import { 
  MaterialRequest, 
  MRItem, 
  PurchaseOrder, 
  POItem, 
  DeliveryOrder, 
  DOItem, 
  Invoice, 
  InvoiceItem, 
  Retur, 
  ReturItem, 
  InventoryItem, 
  Project, 
  Vendor, 
  CustomerClient, 
  User 
} from '../types';
import { formatRupiah } from '../lib/utils';

// ==========================================
// 1. DELETE CONFIRMATION MODAL (SUPER ADMIN)
// ==========================================
interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  docNumber?: string;
  docTypeLabel: string;
  details?: string;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  docNumber,
  docTypeLabel,
  details
}) => {
  const [confirmInput, setConfirmInput] = useState('');

  useEffect(() => {
    if (isOpen) setConfirmInput('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirmClick = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-900/60 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        
        <div className="bg-rose-500 dark:bg-rose-950/80 p-5 text-white flex items-start justify-between border-b border-rose-600 dark:border-rose-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-rose-100 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Otorisasi Khusus Super Admin
              </div>
              <h3 className="font-extrabold text-base leading-tight mt-0.5">Konfirmasi Hapus Data</h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-rose-100 hover:text-white hover:bg-rose-600/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-slate-700 dark:text-slate-200 text-xs">
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-900 dark:text-rose-200">
                Peringatan: Tindakan ini bersifat permanen!
              </p>
              <p className="text-rose-700 dark:text-rose-300 mt-1 leading-relaxed">
                Data dokumen <strong>{docTypeLabel}</strong> akan dihapus permanen dari sistem dan database cloud Firestore. Tindakan ini akan tercatat dalam <em>Audit Trail Log</em>.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Item Yang Dihapus:</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white font-mono">{docNumber || title}</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">{title}</div>
            {details && <div className="text-[11px] text-slate-400 mt-1">{details}</div>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
              Ketik <span className="font-mono font-black text-rose-600 dark:text-rose-400 uppercase">HAPUS</span> untuk melanjutkan:
            </label>
            <input
              type="text"
              placeholder="HAPUS"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono font-bold text-center tracking-widest uppercase focus:border-rose-500 focus:outline-hidden"
            />
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={confirmInput.trim().toUpperCase() !== 'HAPUS'}
            onClick={handleConfirmClick}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-rose-600/30 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Permanen (Super Admin)</span>
          </button>
        </div>

      </div>
    </div>
  );
};

// ==========================================
// 2. EDIT MATERIAL REQUEST (MR) MODAL
// ==========================================
interface EditMRModalProps {
  isOpen: boolean;
  onClose: () => void;
  mr: MaterialRequest | null;
  projects: Project[];
  inventory: InventoryItem[];
  onSubmit: (updatedMR: MaterialRequest) => void;
}

export const EditMRModal: React.FC<EditMRModalProps> = ({
  isOpen,
  onClose,
  mr,
  projects,
  inventory,
  onSubmit
}) => {
  const [formData, setFormData] = useState<MaterialRequest | null>(null);

  useEffect(() => {
    if (mr) {
      setFormData(JSON.parse(JSON.stringify(mr)));
    }
  }, [mr, isOpen]);

  if (!isOpen || !formData) return null;

  const handleItemChange = (index: number, field: keyof MRItem, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleAddItem = () => {
    const newItem: MRItem = {
      id: `item-${Date.now()}`,
      itemCode: `MAT-${String(formData.items.length + 1).padStart(3, '0')}`,
      name: '',
      category: 'Material Sipil & Konstruksi',
      qty: 1,
      unit: 'Pcs',
      estimatedPrice: 0,
      notes: ''
    };
    setFormData({ ...formData, items: [...formData.items, newItem] });
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length <= 1) {
      alert('Minimal harus ada 1 baris item material.');
      return;
    }
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.project.trim()) {
      alert('Nama Proyek / Site wajib diisi.');
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-blue-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-800 rounded-xl">
              <FileText className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Edit Transaksi Super Admin
              </div>
              <h2 className="text-lg font-black font-mono">Edit Dokumen {formData.mrNumber}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-blue-200 hover:text-white hover:bg-blue-800 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Metadata Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nomor MR</label>
              <input
                type="text"
                value={formData.mrNumber}
                onChange={(e) => setFormData({ ...formData, mrNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pengajuan</label>
              <input
                type="date"
                value={formData.requestDate}
                onChange={(e) => setFormData({ ...formData, requestDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Dibutuhkan</label>
              <input
                type="date"
                value={formData.requiredDate}
                onChange={(e) => setFormData({ ...formData, requiredDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Pemohon</label>
              <input
                type="text"
                value={formData.requesterName}
                onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Departemen / Divisi</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Proyek / Site</label>
              <input
                type="text"
                value={formData.project}
                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Prioritas</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Status MR</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-blue-900 dark:text-blue-400"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
                <option value="APPROVED">APPROVED</option>
                <option value="PO_CREATED">PO_CREATED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tujuan / Keperluan</label>
              <input
                type="text"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-blue-600" /> Daftar Item Material ({formData.items.length})
              </h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Baris Material
              </button>
            </div>

            <div className="space-y-2">
              {formData.items.map((item, idx) => (
                <div key={item.id || idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-1 text-center font-bold text-slate-400">{idx + 1}</div>
                  
                  <div className="col-span-3">
                    <input
                      type="text"
                      placeholder="Nama Material"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-semibold"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={item.qty}
                      onChange={(e) => handleItemChange(idx, 'qty', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-center"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="text"
                      placeholder="Satuan"
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-center"
                    />
                  </div>

                  <div className="col-span-3">
                    <input
                      type="text"
                      placeholder="Catatan / Spesifikasi"
                      value={item.notes || ''}
                      onChange={(e) => handleItemChange(idx, 'notes', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                    />
                  </div>

                  <div className="col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg cursor-pointer"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan (Super Admin)</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

// ==========================================
// 3. EDIT PURCHASE ORDER (PO) MODAL
// ==========================================
interface EditPOModalProps {
  isOpen: boolean;
  onClose: () => void;
  po: PurchaseOrder | null;
  vendors: Vendor[];
  projects: Project[];
  onSubmit: (updatedPO: PurchaseOrder) => void;
}

export const EditPOModal: React.FC<EditPOModalProps> = ({
  isOpen,
  onClose,
  po,
  vendors,
  projects,
  onSubmit
}) => {
  const [formData, setFormData] = useState<PurchaseOrder | null>(null);

  useEffect(() => {
    if (po) {
      setFormData(JSON.parse(JSON.stringify(po)));
    }
  }, [po, isOpen]);

  if (!isOpen || !formData) return null;

  const recalculateGrandTotal = (items: POItem[], shipping = formData.shippingCost || 0, discount = formData.discountAmount || 0) => {
    const sub = items.reduce((acc, item) => acc + (item.qty * item.unitPrice), 0);
    return Math.max(0, sub + shipping - discount);
  };

  const handleItemChange = (index: number, field: keyof POItem, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    newItems[index].totalPrice = newItems[index].qty * newItems[index].unitPrice;
    
    const subtotal = newItems.reduce((acc, item) => acc + (item.qty * item.unitPrice), 0);
    const grand = recalculateGrandTotal(newItems, formData.shippingCost, formData.discountAmount);

    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      grandTotal: grand,
      totalAmount: grand
    });
  };

  const handleAddItem = () => {
    const newItem: POItem = {
      id: `item-${Date.now()}`,
      itemCode: `MAT-${String(formData.items.length + 1).padStart(3, '0')}`,
      name: '',
      qty: 1,
      receivedQty: 0,
      unit: 'Pcs',
      unitPrice: 0,
      totalPrice: 0,
      notes: ''
    };
    const newItems = [...formData.items, newItem];
    const subtotal = newItems.reduce((acc, item) => acc + (item.qty * item.unitPrice), 0);
    const grand = recalculateGrandTotal(newItems, formData.shippingCost, formData.discountAmount);

    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      grandTotal: grand,
      totalAmount: grand
    });
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length <= 1) {
      alert('Minimal harus ada 1 baris item material.');
      return;
    }
    const newItems = formData.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((acc, item) => acc + (item.qty * item.unitPrice), 0);
    const grand = recalculateGrandTotal(newItems, formData.shippingCost, formData.discountAmount);

    setFormData({
      ...formData,
      items: newItems,
      subtotal,
      grandTotal: grand,
      totalAmount: grand
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vendorName.trim()) {
      alert('Nama Vendor Rekanan wajib diisi.');
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-amber-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-700 rounded-xl">
              <ShoppingCart className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-black text-amber-200 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Edit Transaksi Super Admin
              </div>
              <h2 className="text-lg font-black font-mono">Edit Purchase Order {formData.poNumber}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-amber-200 hover:text-white hover:bg-amber-700 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Metadata Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nomor PO</label>
              <input
                type="text"
                value={formData.poNumber}
                onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pesanan</label>
              <input
                type="date"
                value={formData.orderDate}
                onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Pengiriman</label>
              <input
                type="date"
                value={formData.expectedDeliveryDate}
                onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Vendor</label>
              <input
                type="text"
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Alokasi Proyek</label>
              <input
                type="text"
                value={formData.projectOrCostCenter}
                onChange={(e) => setFormData({ ...formData, projectOrCostCenter: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Syarat Pembayaran (Terms)</label>
              <input
                type="text"
                value={formData.paymentTerms}
                onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Status Dokumen PO</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-amber-900 dark:text-amber-400"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
                <option value="APPROVED">APPROVED</option>
                <option value="SENT_TO_VENDOR">SENT_TO_VENDOR</option>
                <option value="PARTIALLY_DELIVERED">PARTIALLY_DELIVERED</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="INVOICED">INVOICED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Biaya Kirim (Rp)</label>
              <input
                type="number"
                value={formData.shippingCost || 0}
                onChange={(e) => {
                  const s = parseFloat(e.target.value) || 0;
                  const g = recalculateGrandTotal(formData.items, s, formData.discountAmount);
                  setFormData({ ...formData, shippingCost: s, grandTotal: g, totalAmount: g });
                }}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Diskon (Rp)</label>
              <input
                type="number"
                value={formData.discountAmount || 0}
                onChange={(e) => {
                  const d = parseFloat(e.target.value) || 0;
                  const g = recalculateGrandTotal(formData.items, formData.shippingCost, d);
                  setFormData({ ...formData, discountAmount: d, grandTotal: g, totalAmount: g });
                }}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-amber-600" /> Item Material & Harga Beli ({formData.items.length})
              </h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Baris Item
              </button>
            </div>

            <div className="space-y-2">
              {formData.items.map((item, idx) => (
                <div key={item.id || idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-1 text-center font-bold text-slate-400">{idx + 1}</div>
                  
                  <div className="col-span-3">
                    <input
                      type="text"
                      placeholder="Nama Material"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-semibold"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={item.qty}
                      onChange={(e) => handleItemChange(idx, 'qty', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-center"
                    />
                  </div>

                  <div className="col-span-1">
                    <input
                      type="text"
                      placeholder="Satuan"
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-center"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Harga Satuan (Rp)"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono text-right"
                    />
                  </div>

                  <div className="col-span-2 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {formatRupiah(item.qty * item.unitPrice)}
                  </div>

                  <div className="col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Total summary */}
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-center justify-between text-xs">
              <span className="font-bold text-amber-950 dark:text-amber-200">Total Akhir PO (Netto Non-PPN):</span>
              <span className="text-base font-black font-mono text-amber-900 dark:text-amber-300">{formatRupiah(formData.grandTotal)}</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-amber-600 hover:bg-amber-700 shadow-md shadow-amber-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan PO (Super Admin)</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

// ==========================================
// 4. EDIT DELIVERY ORDER (DO) MODAL
// ==========================================
interface EditDOModalProps {
  isOpen: boolean;
  onClose: () => void;
  doDoc: DeliveryOrder | null;
  onSubmit: (updatedDO: DeliveryOrder) => void;
}

export const EditDOModal: React.FC<EditDOModalProps> = ({
  isOpen,
  onClose,
  doDoc,
  onSubmit
}) => {
  const [formData, setFormData] = useState<DeliveryOrder | null>(null);

  useEffect(() => {
    if (doDoc) {
      setFormData(JSON.parse(JSON.stringify(doDoc)));
    }
  }, [doDoc, isOpen]);

  if (!isOpen || !formData) return null;

  const handleItemChange = (index: number, field: keyof DOItem, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-6">
        
        <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-700 rounded-xl">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-black text-emerald-200 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Edit Transaksi Super Admin
              </div>
              <h2 className="text-lg font-black font-mono">Edit Surat Jalan {formData.doNumber}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-700 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nomor Surat Jalan (DO)</label>
              <input
                type="text"
                value={formData.doNumber}
                onChange={(e) => setFormData({ ...formData, doNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Referensi Nomor PO</label>
              <input
                type="text"
                value={formData.poNumber}
                onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pengiriman</label>
              <input
                type="date"
                value={formData.deliveryDate}
                onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Driver / Ekspedisi</label>
              <input
                type="text"
                value={formData.driverName || ''}
                onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nomor Polisi Kendaraan</label>
              <input
                type="text"
                value={formData.vehicleNumber || ''}
                onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Status Penerimaan</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-emerald-900 dark:text-emerald-400"
              >
                <option value="IN_TRANSIT">IN_TRANSIT (Dalam Pengiriman)</option>
                <option value="RECEIVED_PARTIAL">RECEIVED_PARTIAL (Diterima Sebagian)</option>
                <option value="RECEIVED_FULL">RECEIVED_FULL (Diterima Lengkap)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Penerima Gudang / Lapangan</label>
              <input
                type="text"
                value={formData.receivedBy || ''}
                onChange={(e) => setFormData({ ...formData, receivedBy: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tanggal Diterima</label>
              <input
                type="date"
                value={formData.receivedDate || ''}
                onChange={(e) => setFormData({ ...formData, receivedDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Catatan Tambahan</label>
              <input
                type="text"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Boxes className="w-4 h-4 text-emerald-600" /> Rincian Item Fisik Material ({formData.items.length})
            </h3>

            <div className="space-y-2">
              {formData.items.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-1 text-center font-bold text-slate-400">{idx + 1}</div>
                  
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Nama Material"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-semibold"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] text-slate-400">Qty Dikirim ({item.unit})</label>
                    <input
                      type="number"
                      value={item.qtyDispatched}
                      onChange={(e) => handleItemChange(idx, 'qtyDispatched', parseFloat(e.target.value) || 0)}
                      className="w-full p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono text-center"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] text-emerald-600 font-bold">Qty Diterima ({item.unit})</label>
                    <input
                      type="number"
                      value={item.qtyReceived}
                      onChange={(e) => handleItemChange(idx, 'qtyReceived', parseFloat(e.target.value) || 0)}
                      className="w-full p-1.5 rounded-lg border border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/40 font-mono font-bold text-center"
                    />
                  </div>

                  <div className="col-span-3">
                    <select
                      value={item.condition}
                      onChange={(e) => handleItemChange(idx, 'condition', e.target.value as any)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs font-bold"
                    >
                      <option value="GOOD">Kondisi BAIK (GOOD)</option>
                      <option value="DAMAGED">RUSAK (DAMAGED)</option>
                      <option value="WRONG_SPEC">SALAH SPEK</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan DO (Super Admin)</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

// ==========================================
// 5. EDIT INVOICE MODAL
// ==========================================
interface EditInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onSubmit: (updatedInvoice: Invoice) => void;
}

export const EditInvoiceModal: React.FC<EditInvoiceModalProps> = ({
  isOpen,
  onClose,
  invoice,
  onSubmit
}) => {
  const [formData, setFormData] = useState<Invoice | null>(null);

  useEffect(() => {
    if (invoice) {
      setFormData(JSON.parse(JSON.stringify(invoice)));
    }
  }, [invoice, isOpen]);

  if (!isOpen || !formData) return null;

  const recalculateInvoiceTotal = (items: InvoiceItem[], shipping = formData.shippingCost || 0, discount = formData.discountAmount || 0) => {
    const sub = items.reduce((acc, item) => acc + (item.qty * (item.sellingPrice || 0)), 0);
    const total = Math.max(0, sub + shipping - discount);
    return { sub, total };
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    newItems[index].totalPrice = newItems[index].qty * (newItems[index].sellingPrice || 0);

    const { sub, total } = recalculateInvoiceTotal(newItems, formData.shippingCost, formData.discountAmount);
    const balance = Math.max(0, total - (formData.paidAmount || 0));

    setFormData({
      ...formData,
      items: newItems,
      subtotal: sub,
      totalAmount: total,
      balanceDue: balance
    });
  };

  const handleAddItem = () => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      itemCode: `MAT-${String(formData.items.length + 1).padStart(3, '0')}`,
      name: '',
      qty: 1,
      unit: 'Pcs',
      costPrice: 0,
      sellingPrice: 0,
      totalPrice: 0
    };
    const newItems = [...formData.items, newItem];
    const { sub, total } = recalculateInvoiceTotal(newItems, formData.shippingCost, formData.discountAmount);
    const balance = Math.max(0, total - (formData.paidAmount || 0));

    setFormData({
      ...formData,
      items: newItems,
      subtotal: sub,
      totalAmount: total,
      balanceDue: balance
    });
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length <= 1) {
      alert('Minimal harus ada 1 baris item invoice.');
      return;
    }
    const newItems = formData.items.filter((_, i) => i !== index);
    const { sub, total } = recalculateInvoiceTotal(newItems, formData.shippingCost, formData.discountAmount);
    const balance = Math.max(0, total - (formData.paidAmount || 0));

    setFormData({
      ...formData,
      items: newItems,
      subtotal: sub,
      totalAmount: total,
      balanceDue: balance
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-6">
        
        <div className="bg-purple-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-800 rounded-xl">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-black text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Edit Transaksi Super Admin
              </div>
              <h2 className="text-lg font-black font-mono">Edit Faktur Tagihan {formData.invoiceNumber}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-purple-200 hover:text-white hover:bg-purple-800 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nomor Invoice</label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tanggal Faktur</label>
              <input
                type="date"
                value={formData.invoiceDate}
                onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Jatuh Tempo</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Klien / Perusahaan</label>
              <input
                type="text"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Referensi Nomor PO</label>
              <input
                type="text"
                value={formData.poNumber}
                onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Status Pelunasan</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-purple-900 dark:text-purple-400"
              >
                <option value="UNPAID">UNPAID (Belum Dibayar)</option>
                <option value="PARTIAL">PARTIAL (Dibayar Sebagian)</option>
                <option value="PAID">PAID (Lunas)</option>
                <option value="OVERDUE">OVERDUE (Jatuh Tempo)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Proyek Terkait</label>
              <input
                type="text"
                value={formData.projectName || ''}
                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">No. Telp / PIC Klien</label>
              <input
                type="text"
                value={formData.clientPhone || ''}
                onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Alamat Penagihan Klien</label>
              <input
                type="text"
                value={formData.clientAddress || ''}
                onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Biaya Ongkir / Ekspedisi (Rp)</label>
              <input
                type="number"
                value={formData.shippingCost || 0}
                onChange={(e) => {
                  const s = parseFloat(e.target.value) || 0;
                  const { total } = recalculateInvoiceTotal(formData.items, s, formData.discountAmount);
                  setFormData({ ...formData, shippingCost: s, totalAmount: total, balanceDue: Math.max(0, total - (formData.paidAmount || 0)) });
                }}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Diskon Klien (Rp)</label>
              <input
                type="number"
                value={formData.discountAmount || 0}
                onChange={(e) => {
                  const d = parseFloat(e.target.value) || 0;
                  const { total } = recalculateInvoiceTotal(formData.items, formData.shippingCost, d);
                  setFormData({ ...formData, discountAmount: d, totalAmount: total, balanceDue: Math.max(0, total - (formData.paidAmount || 0)) });
                }}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Total Terbayar (Rp)</label>
              <input
                type="number"
                value={formData.paidAmount || 0}
                onChange={(e) => {
                  const p = parseFloat(e.target.value) || 0;
                  const bal = Math.max(0, formData.totalAmount - p);
                  setFormData({ 
                    ...formData, 
                    paidAmount: p, 
                    balanceDue: bal,
                    status: bal === 0 ? 'PAID' : (p > 0 ? 'PARTIAL' : 'UNPAID')
                  });
                }}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Catatan Tagihan / Syarat Pembayaran</label>
              <input
                type="text"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-purple-600" /> Rincian Tagihan Pekerjaan / Material ({formData.items.length})
              </h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Baris
              </button>
            </div>

            <div className="space-y-2">
              {formData.items.map((item, idx) => (
                <div key={item.id || idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-1 text-center font-bold text-slate-400">{idx + 1}</div>
                  
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Deskripsi Pekerjaan / Material"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-semibold"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={item.qty}
                      onChange={(e) => handleItemChange(idx, 'qty', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-center"
                    />
                  </div>

                  <div className="col-span-1">
                    <input
                      type="text"
                      placeholder="Satuan"
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-center"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Harga Jual Klien (Rp)"
                      value={item.sellingPrice || 0}
                      onChange={(e) => handleItemChange(idx, 'sellingPrice', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono text-right font-bold"
                    />
                  </div>

                  <div className="col-span-1 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {formatRupiah(item.qty * (item.sellingPrice || 0))}
                  </div>

                  <div className="col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-purple-950 dark:text-purple-200">Total Tagihan (Netto Non-PPN): <span className="font-mono text-sm font-black text-purple-900 dark:text-purple-300">{formatRupiah(formData.totalAmount)}</span></div>
                <div className="text-[11px] text-slate-500 mt-0.5">Sudah Dibayar: {formatRupiah(formData.paidAmount || 0)}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Sisa Tagihan Klien:</div>
                <div className="text-base font-black font-mono text-rose-600 dark:text-rose-400">{formatRupiah(formData.balanceDue)}</div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Invoice (Super Admin)</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

// ==========================================
// 6. EDIT RETUR MODAL
// ==========================================
interface EditReturModalProps {
  isOpen: boolean;
  onClose: () => void;
  retur: Retur | null;
  onSubmit: (updatedRetur: Retur) => void;
}

export const EditReturModal: React.FC<EditReturModalProps> = ({
  isOpen,
  onClose,
  retur,
  onSubmit
}) => {
  const [formData, setFormData] = useState<Retur | null>(null);

  useEffect(() => {
    if (retur) {
      setFormData(JSON.parse(JSON.stringify(retur)));
    }
  }, [retur, isOpen]);

  if (!isOpen || !formData) return null;

  const handleItemChange = (index: number, field: keyof ReturItem, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-6">
        
        <div className="bg-rose-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-800 rounded-xl">
              <RotateCcw className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-black text-rose-200 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Edit Transaksi Super Admin
              </div>
              <h2 className="text-lg font-black font-mono">Edit Berita Acara Retur {formData.returNumber}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-rose-200 hover:text-white hover:bg-rose-800 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nomor Retur</label>
              <input
                type="text"
                value={formData.returNumber}
                onChange={(e) => setFormData({ ...formData, returNumber: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tanggal Retur</label>
              <input
                type="date"
                value={formData.returDate}
                onChange={(e) => setFormData({ ...formData, returDate: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Vendor Tujuan</label>
              <input
                type="text"
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Status Retur</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-rose-900 dark:text-rose-400"
              >
                <option value="PENDING">PENDING (Menunggu Penggantian Vendor)</option>
                <option value="COMPLETED">COMPLETED (Selesai Diganti / Dikompensasi)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Alasan Utama Pengembalian</label>
              <input
                type="text"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Boxes className="w-4 h-4 text-rose-600" /> Item Barang Yang Diretur ({formData.items.length})
            </h3>

            <div className="space-y-2">
              {formData.items.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-12 gap-2 items-center text-xs">
                  <div className="col-span-1 text-center font-bold text-slate-400">{idx + 1}</div>
                  
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Nama Material"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-semibold"
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty Retur"
                      value={item.qty}
                      onChange={(e) => handleItemChange(idx, 'qty', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-rose-300 bg-white dark:bg-slate-950 font-bold text-center text-rose-700 dark:text-rose-400"
                    />
                  </div>

                  <div className="col-span-1">
                    <input
                      type="text"
                      placeholder="Satuan"
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-center"
                    />
                  </div>

                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Alasan Cacat / Salah Spek"
                      value={item.reason}
                      onChange={(e) => handleItemChange(idx, 'reason', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/30 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Retur (Super Admin)</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

// ==========================================
// 7. EDIT INVENTORY ITEM MODAL
// ==========================================
interface EditInventoryItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  onSubmit: (updatedItem: InventoryItem) => void;
}

export const EditInventoryItemModal: React.FC<EditInventoryItemModalProps> = ({
  isOpen,
  onClose,
  item,
  onSubmit
}) => {
  const [formData, setFormData] = useState<InventoryItem | null>(null);

  useEffect(() => {
    if (item) {
      setFormData(JSON.parse(JSON.stringify(item)));
    }
  }, [item, isOpen]);

  if (!isOpen || !formData) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Nama Material wajib diisi.');
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-6">
        
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-xl">
              <Boxes className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Edit Master SKU (Super Admin)
              </div>
              <h2 className="text-lg font-black font-mono">{formData.itemCode} - {formData.name}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Kode Material (SKU)</label>
              <input
                type="text"
                value={formData.itemCode}
                onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Kategori Material</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Material / Barang</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-bold text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Spesifikasi & Standar Mutu</label>
              <textarea
                rows={2}
                value={formData.specification || ''}
                onChange={(e) => setFormData({ ...formData, specification: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Satuan Unit</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Batas Minimum Stok (Reorder Point)</label>
              <input
                type="number"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: parseFloat(e.target.value) || 0 })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono text-center font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Harga Beli Supplier (HPP) (Rp)</label>
              <input
                type="number"
                value={formData.purchasePrice || 0}
                onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono text-right font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Harga Jual Resmi ke Klien (Rp)</label>
              <input
                type="number"
                value={formData.clientSellPrice || 0}
                onChange={(e) => setFormData({ ...formData, clientSellPrice: parseFloat(e.target.value) || 0 })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 font-mono text-right font-bold text-emerald-600 dark:text-emerald-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Lokasi Rak / Gudang</label>
              <input
                type="text"
                value={formData.warehouseLocation || ''}
                onChange={(e) => setFormData({ ...formData, warehouseLocation: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Vendor Supplier Utama</label>
              <input
                type="text"
                value={formData.supplier || ''}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 shadow-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan SKU (Super Admin)</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
