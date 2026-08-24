import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard, 
  FileText, 
  ExternalLink,
  Printer,
  Download,
  CheckCircle2,
  AlertCircle,
  X,
  User as UserIcon,
  Tag,
  ShoppingBag
} from 'lucide-react';
import { Vendor, User, PurchaseOrder } from '../types';

interface SuppliersViewProps {
  currentUser: User;
  vendors: Vendor[];
  pos?: PurchaseOrder[];
  onAddVendor: (vendor: Omit<Vendor, 'id'>) => void;
  onUpdateVendor: (vendor: Vendor) => void;
  onDeleteVendor: (vendorId: string) => void;
  onOpenCreatePOForVendor?: (vendor: Vendor) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  currentUser,
  vendors = [],
  pos = [],
  onAddVendor,
  onUpdateVendor,
  onDeleteVendor,
  onOpenCreatePOForVendor
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [vendorToEdit, setVendorToEdit] = useState<Vendor | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPicName, setFormPicName] = useState('');
  const [formPicPhone, setFormPicPhone] = useState('');
  const [formNpwp, setFormNpwp] = useState('');
  const [formBankName, setFormBankName] = useState('');
  const [formBankAccount, setFormBankAccount] = useState('');
  const [formBankHolder, setFormBankHolder] = useState('');
  const [formCategory, setFormCategory] = useState('Material Konstruksi');
  const [formPaymentTerm, setFormPaymentTerm] = useState('Net 30 Hari');

  const canManage = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'KBB_PURCHASING' || currentUser.role === 'MANAGER_HO';

  const resetForm = () => {
    const nextCode = `SUP-${String(vendors.length + 1).padStart(3, '0')}`;
    setFormCode(nextCode);
    setFormName('');
    setFormAddress('');
    setFormPhone('');
    setFormEmail('');
    setFormPicName('');
    setFormPicPhone('');
    setFormNpwp('');
    setFormBankName('Bank Mandiri');
    setFormBankAccount('');
    setFormBankHolder('');
    setFormCategory('Material Konstruksi');
    setFormPaymentTerm('Net 30 Hari');
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (v: Vendor) => {
    setVendorToEdit(v);
    setFormCode(v.code || '');
    setFormName(v.name || '');
    setFormAddress(v.address || '');
    setFormPhone(v.phone || '');
    setFormEmail(v.email || '');
    setFormPicName(v.picName || '');
    setFormPicPhone(v.picPhone || '');
    setFormNpwp(v.npwp || '');
    setFormBankName(v.bankName || '');
    setFormBankAccount(v.bankAccount || '');
    setFormBankHolder(v.bankHolder || '');
    setFormCategory(v.category || 'Material Konstruksi');
    setFormPaymentTerm(v.paymentTermDefault || 'Net 30 Hari');
    setIsEditModalOpen(true);
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formAddress.trim()) {
      alert('Mohon lengkapi Nama Supplier dan Alamat!');
      return;
    }

    onAddVendor({
      code: formCode.trim() || `SUP-${Date.now().toString().slice(-4)}`,
      name: formName.trim(),
      address: formAddress.trim(),
      phone: formPhone.trim(),
      email: formEmail.trim(),
      picName: formPicName.trim(),
      picPhone: formPicPhone.trim(),
      npwp: formNpwp.trim(),
      bankName: formBankName.trim(),
      bankAccount: formBankAccount.trim(),
      bankHolder: formBankHolder.trim() || formName.trim(),
      category: formCategory,
      paymentTermDefault: formPaymentTerm,
      rating: 5
    });

    setIsCreateModalOpen(false);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorToEdit || !formName.trim() || !formAddress.trim()) {
      alert('Mohon lengkapi Nama Supplier dan Alamat!');
      return;
    }

    onUpdateVendor({
      ...vendorToEdit,
      code: formCode.trim() || vendorToEdit.code,
      name: formName.trim(),
      address: formAddress.trim(),
      phone: formPhone.trim(),
      email: formEmail.trim(),
      picName: formPicName.trim(),
      picPhone: formPicPhone.trim(),
      npwp: formNpwp.trim(),
      bankName: formBankName.trim(),
      bankAccount: formBankAccount.trim(),
      bankHolder: formBankHolder.trim() || formName.trim(),
      category: formCategory,
      paymentTermDefault: formPaymentTerm
    });

    setIsEditModalOpen(false);
    setVendorToEdit(null);
  };

  const handleDelete = (id: string) => {
    onDeleteVendor(id);
    setDeleteConfirmId(null);
    if (selectedVendor?.id === id) setSelectedVendor(null);
  };

  // Filter vendors
  const term = searchTerm.trim().toLowerCase();
  const filteredVendors = vendors.filter(v => {
    if (!term) return true;
    return (
      (v.code || '').toLowerCase().includes(term) ||
      (v.name || '').toLowerCase().includes(term) ||
      (v.address || '').toLowerCase().includes(term) ||
      (v.phone || '').toLowerCase().includes(term) ||
      (v.picName || '').toLowerCase().includes(term) ||
      (v.category || '').toLowerCase().includes(term)
    );
  });

  const getVendorPOCount = (vendorId: string, vendorName: string) => {
    return pos.filter(p => p.vendorId === vendorId || p.vendorName?.toLowerCase() === vendorName?.toLowerCase()).length;
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase tracking-wider">
            <Truck className="w-4 h-4" />
            <span>Modul Operasional & Pengadaan</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 font-serif">
            Pengaturan Supplier
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola data master vendor rekanan pengadaan: Kode Supplier, Nama Perusahaan, Alamat, dan Kontak PIC.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {canManage && (
            <button
              id="btn-add-supplier"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Supplier Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{vendors.length}</div>
            <div className="text-xs text-slate-500 font-medium">Total Rekanan Supplier</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {vendors.filter(v => v.address && v.code).length}
            </div>
            <div className="text-xs text-slate-500 font-medium">Supplier Lengkap & Terverifikasi</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {pos.length} PO
            </div>
            <div className="text-xs text-slate-500 font-medium">Total Transaksi Pemesanan (PO)</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="w-full sm:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            id="supplier-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari Kode, Nama Supplier, Alamat, PIC..."
            className="w-full text-xs pl-9 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium self-end sm:self-center">
          Menampilkan <strong className="text-slate-800">{filteredVendors.length}</strong> dari {vendors.length} supplier
        </div>
      </div>

      {/* Supplier Table & List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredVendors.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 text-base">Belum Ada Data Supplier</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              {searchTerm 
                ? 'Tidak ditemukan supplier yang sesuai dengan pencarian Anda.' 
                : 'Mulai daftarkan supplier rekanan untuk kebutuhan Purchase Order dan pengadaan material.'}
            </p>
            {canManage && !searchTerm && (
              <button
                onClick={handleOpenCreate}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Supplier Pertama</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3.5 w-12 text-center">No</th>
                  <th className="p-3.5 w-32">Kode Supplier</th>
                  <th className="p-3.5">Nama Supplier / Perusahaan</th>
                  <th className="p-3.5">Alamat Lengkap</th>
                  <th className="p-3.5">Kontak & PIC</th>
                  <th className="p-3.5">Rekening Bank</th>
                  <th className="p-3.5 text-center">Transaksi PO</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredVendors.map((vendor, idx) => {
                  const poCount = getVendorPOCount(vendor.id, vendor.name);
                  return (
                    <tr key={vendor.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="p-3.5 text-center text-slate-400 font-mono">{idx + 1}</td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-900 border border-blue-200 font-mono font-bold text-[11px]">
                          {vendor.code || `SUP-${String(idx + 1).padStart(3, '0')}`}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{vendor.name}</span>
                        </div>
                        {vendor.category && (
                          <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                            <Tag className="w-3 h-3 text-slate-400" />
                            <span>{vendor.category}</span>
                            {vendor.paymentTermDefault && <span>&bull; {vendor.paymentTermDefault}</span>}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <div className="flex items-start gap-1.5 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{vendor.address || '-'}</span>
                        </div>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="space-y-0.5 text-slate-600">
                          {vendor.phone && (
                            <div className="flex items-center gap-1.5 font-mono">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{vendor.phone}</span>
                            </div>
                          )}
                          {vendor.picName && (
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-medium">
                              <UserIcon className="w-3 h-3 text-slate-400" />
                              <span>PIC: {vendor.picName} {vendor.picPhone ? `(${vendor.picPhone})` : ''}</span>
                            </div>
                          )}
                          {vendor.email && (
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                              <Mail className="w-3 h-3 text-slate-400" />
                              <span>{vendor.email}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        {vendor.bankAccount ? (
                          <div className="text-[11px]">
                            <div className="font-semibold text-slate-800">{vendor.bankName || 'Bank'}</div>
                            <div className="font-mono text-slate-600 font-bold">{vendor.bankAccount}</div>
                            {vendor.bankHolder && <div className="text-[10px] text-slate-500">a/n {vendor.bankHolder}</div>}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Belum diisi</span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${poCount > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                          {poCount} PO
                        </span>
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {onOpenCreatePOForVendor && (
                            <button
                              onClick={() => onOpenCreatePOForVendor(vendor)}
                              title="Buat PO ke Supplier ini"
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedVendor(vendor)}
                            title="Lihat Detail Supplier"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          {canManage && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(vendor)}
                                title="Edit Data Supplier"
                                className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(vendor.id)}
                                title="Hapus Supplier"
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-600/30 rounded-lg text-blue-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Tambah Supplier Rekanan Baru</h3>
                  <p className="text-xs text-slate-400">Daftarkan data supplier, alamat, kode supplier, dan informasi bank</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCreate} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1 text-slate-700">Kode Supplier: *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Contoh: SUP-001"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                  <span className="text-[10px] text-slate-400">Kode unik identifikasi supplier</span>
                </div>

                <div>
                  <label className="font-bold block mb-1 text-slate-700">Nama Supplier / PT: *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: PT. Baja Utama Perkasa"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1 text-slate-700">Alamat Lengkap Supplier: *</label>
                <textarea
                  rows={2}
                  required
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Alamat kantor / gudang supplier, kota, kode pos..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Kategori Supplier:</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="Material Konstruksi">Material Konstruksi</option>
                    <option value="Pembelian Langsung">Pembelian Langsung (Spot Buy / Non-Rekanan)</option>
                    <option value="Mekanikal & Elektrikal">Mekanikal & Elektrikal</option>
                    <option value="Alat Berat & Rental">Alat Berat & Rental</option>
                    <option value="Pipa & Fitting">Pipa & Fitting</option>
                    <option value="Safety & APD">Safety & APD</option>
                    <option value="General Supplies">General Supplies</option>
                    <option value="Jasa & Subkontraktor">Jasa & Subkontraktor</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">No. Telepon Kantor:</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="021-xxxxxxxx / 0812xxxx"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Email Perusahaan:</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="sales@vendor.com"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Nama PIC / Sales:</label>
                  <input
                    type="text"
                    value={formPicName}
                    onChange={(e) => setFormPicName(e.target.value)}
                    placeholder="Bapak / Ibu Sales"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">No. HP / WA PIC:</label>
                  <input
                    type="text"
                    value={formPicPhone}
                    onChange={(e) => setFormPicPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">NPWP Perusahaan:</label>
                  <input
                    type="text"
                    value={formNpwp}
                    onChange={(e) => setFormNpwp(e.target.value)}
                    placeholder="01.234.567.8-901.000"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Nama Bank:</label>
                  <input
                    type="text"
                    value={formBankName}
                    onChange={(e) => setFormBankName(e.target.value)}
                    placeholder="Mandiri / BCA / BNI / BRI"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Nomor Rekening:</label>
                  <input
                    type="text"
                    value={formBankAccount}
                    onChange={(e) => setFormBankAccount(e.target.value)}
                    placeholder="156-00-xxxxxx-x"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Atas Nama Rekening:</label>
                  <input
                    type="text"
                    value={formBankHolder}
                    onChange={(e) => setFormBankHolder(e.target.value)}
                    placeholder="PT. / Nama Pemilik"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  Simpan Supplier
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditModalOpen && vendorToEdit && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-600/30 rounded-lg text-amber-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Edit Data Supplier</h3>
                  <p className="text-xs text-slate-400">{vendorToEdit.name} ({vendorToEdit.code})</p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitEdit} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1 text-slate-700">Kode Supplier: *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1 text-slate-700">Nama Supplier / PT: *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1 text-slate-700">Alamat Lengkap: *</label>
                <textarea
                  rows={2}
                  required
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Kategori Supplier:</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="Material Konstruksi">Material Konstruksi</option>
                    <option value="Pembelian Langsung">Pembelian Langsung (Spot Buy / Non-Rekanan)</option>
                    <option value="Mekanikal & Elektrikal">Mekanikal & Elektrikal</option>
                    <option value="Alat Berat & Rental">Alat Berat & Rental</option>
                    <option value="Pipa & Fitting">Pipa & Fitting</option>
                    <option value="Safety & APD">Safety & APD</option>
                    <option value="General Supplies">General Supplies</option>
                    <option value="Jasa & Subkontraktor">Jasa & Subkontraktor</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">No. Telepon Kantor:</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Email Perusahaan:</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Nama PIC / Sales:</label>
                  <input
                    type="text"
                    value={formPicName}
                    onChange={(e) => setFormPicName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">No. HP / WA PIC:</label>
                  <input
                    type="text"
                    value={formPicPhone}
                    onChange={(e) => setFormPicPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">NPWP Perusahaan:</label>
                  <input
                    type="text"
                    value={formNpwp}
                    onChange={(e) => setFormNpwp(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Nama Bank:</label>
                  <input
                    type="text"
                    value={formBankName}
                    onChange={(e) => setFormBankName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Nomor Rekening:</label>
                  <input
                    type="text"
                    value={formBankAccount}
                    onChange={(e) => setFormBankAccount(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Atas Nama Rekening:</label>
                  <input
                    type="text"
                    value={formBankHolder}
                    onChange={(e) => setFormBankHolder(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-lg shadow-amber-600/30 cursor-pointer"
                >
                  Perbarui Supplier
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-600/30 rounded-lg text-blue-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">{selectedVendor.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">Kode: {selectedVendor.code}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedVendor(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alamat Lengkap:</div>
                <div className="text-slate-800 font-medium leading-relaxed">{selectedVendor.address || '-'}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Kontak Kantor:</div>
                  <div className="font-mono text-slate-800 font-bold">{selectedVendor.phone || '-'}</div>
                  <div className="font-mono text-slate-600 text-[11px]">{selectedVendor.email || '-'}</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">PIC Supplier:</div>
                  <div className="font-bold text-slate-800">{selectedVendor.picName || '-'}</div>
                  <div className="font-mono text-slate-600 text-[11px]">{selectedVendor.picPhone || '-'}</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Informasi Pembayaran & Rekening:</div>
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <div><strong>Bank:</strong> {selectedVendor.bankName || '-'}</div>
                  <div><strong>No. Rekening:</strong> <span className="font-mono font-bold">{selectedVendor.bankAccount || '-'}</span></div>
                  <div><strong>Atas Nama:</strong> {selectedVendor.bankHolder || '-'}</div>
                  <div><strong>NPWP:</strong> <span className="font-mono">{selectedVendor.npwp || '-'}</span></div>
                  <div><strong>Syarat Bayar:</strong> {selectedVendor.paymentTermDefault || 'Net 30'}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <div className="text-slate-500 text-[11px]">
                  Total PO: <strong>{getVendorPOCount(selectedVendor.id, selectedVendor.name)} Transaksi</strong>
                </div>

                <div className="flex items-center gap-2">
                  {onOpenCreatePOForVendor && (
                    <button
                      onClick={() => {
                        const target = selectedVendor;
                        setSelectedVendor(null);
                        onOpenCreatePOForVendor(target);
                      }}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Buat PO</span>
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedVendor(null)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-semibold cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-4 text-center border border-slate-200 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Hapus Data Supplier Ini?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Data supplier yang dihapus tidak dapat dipulihkan. Pastikan supplier tidak sedang aktif dalam transaksi PO berjalan.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30 cursor-pointer"
              >
                Ya, Hapus Supplier
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
