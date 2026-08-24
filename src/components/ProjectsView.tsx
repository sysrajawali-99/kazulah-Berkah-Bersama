import React, { useState } from 'react';
import { 
  FolderKanban, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Users, 
  Briefcase, 
  Building2, 
  MapPin, 
  Calendar, 
  DollarSign, 
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  FileText,
  Layers,
  ArrowRight,
  TrendingUp,
  Tag
} from 'lucide-react';
import { Project, User, MaterialRequest } from '../types';

interface ProjectsViewProps {
  currentUser: User;
  projects: Project[];
  materialRequests?: MaterialRequest[];
  onAddProject: (project: Omit<Project, 'id'>) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onOpenCreateMRForProject?: (project: Project) => void;
  onViewMRDetails?: (mr: MaterialRequest) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  currentUser,
  projects = [],
  materialRequests = [],
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onOpenCreateMRForProject,
  onViewMRDetails
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('Konstruksi Sipil & Bangunan');
  const [formCustomType, setFormCustomType] = useState('');
  const [formManpower, setFormManpower] = useState<number>(10);
  const [formClient, setFormClient] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formPicName, setFormPicName] = useState('');
  const [formPicPhone, setFormPicPhone] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formBudget, setFormBudget] = useState<number>(0);
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'PLANNING' | 'COMPLETED' | 'ON_HOLD'>('ACTIVE');
  const [formDescription, setFormDescription] = useState('');

  const canManage = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'MANAGER_HO' || currentUser.role === 'ADMIN_HO' || currentUser.role === 'KBB_PURCHASING';

  const PROJECT_TYPES = [
    'Konstruksi Sipil & Bangunan',
    'Mekanikal & Elektrikal (MEP)',
    'Fabrikasi & Struktur Baja',
    'Pengadaan & Logistik Industri',
    'Maintenance, Repair & Overhaul (MRO)',
    'Pekerjaan Tanah, Cut & Fill',
    'Pemasangan Pipa (Piping & Plumbing)',
    'Interior & Finishing Arsitektural',
    'Lainnya (Kustom)'
  ];

  const resetForm = () => {
    const count = projects.length + 1;
    const nextCode = `PRJ-${String(count).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];
    setFormCode(nextCode);
    setFormName('');
    setFormType('Konstruksi Sipil & Bangunan');
    setFormCustomType('');
    setFormManpower(12);
    setFormClient('');
    setFormLocation('Kawasan Industri MM2100, Cikarang');
    setFormPicName('');
    setFormPicPhone('');
    setFormStartDate(today);
    setFormEndDate('');
    setFormBudget(0);
    setFormStatus('ACTIVE');
    setFormDescription('');
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (p: Project) => {
    setProjectToEdit(p);
    setFormCode(p.code || '');
    setFormName(p.name || '');
    
    if (PROJECT_TYPES.includes(p.projectType)) {
      setFormType(p.projectType);
      setFormCustomType('');
    } else {
      setFormType('Lainnya (Kustom)');
      setFormCustomType(p.projectType);
    }

    setFormManpower(p.manpowerCount || 0);
    setFormClient(p.clientName || '');
    setFormLocation(p.location || '');
    setFormPicName(p.picName || '');
    setFormPicPhone(p.picPhone || '');
    setFormStartDate(p.startDate || '');
    setFormEndDate(p.endDate || '');
    setFormBudget(p.budget || 0);
    setFormStatus(p.status || 'ACTIVE');
    setFormDescription(p.description || '');
    setIsEditModalOpen(true);
  };

  const getEffectiveProjectType = () => {
    if (formType === 'Lainnya (Kustom)') {
      return formCustomType.trim() || 'Kustom / Umum';
    }
    return formType;
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('Mohon masukkan Nama Project!');
      return;
    }

    onAddProject({
      code: formCode.trim() || `PRJ-${Date.now().toString().slice(-4)}`,
      name: formName.trim(),
      projectType: getEffectiveProjectType(),
      manpowerCount: Number(formManpower) || 0,
      clientName: formClient.trim(),
      location: formLocation.trim(),
      picName: formPicName.trim(),
      picPhone: formPicPhone.trim(),
      startDate: formStartDate,
      endDate: formEndDate,
      budget: Number(formBudget) || 0,
      status: formStatus,
      description: formDescription.trim()
    });

    setIsCreateModalOpen(false);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectToEdit || !formName.trim()) {
      alert('Mohon masukkan Nama Project!');
      return;
    }

    onUpdateProject({
      ...projectToEdit,
      code: formCode.trim() || projectToEdit.code,
      name: formName.trim(),
      projectType: getEffectiveProjectType(),
      manpowerCount: Number(formManpower) || 0,
      clientName: formClient.trim(),
      location: formLocation.trim(),
      picName: formPicName.trim(),
      picPhone: formPicPhone.trim(),
      startDate: formStartDate,
      endDate: formEndDate,
      budget: Number(formBudget) || 0,
      status: formStatus,
      description: formDescription.trim()
    });

    setIsEditModalOpen(false);
    setProjectToEdit(null);
  };

  const handleDelete = (id: string) => {
    onDeleteProject(id);
    setDeleteConfirmId(null);
    if (selectedProject?.id === id) setSelectedProject(null);
  };

  // Get MRs linked to a project
  const getProjectMRs = (project: Project) => {
    return materialRequests.filter(mr => 
      mr.projectId === project.id || 
      mr.project?.toLowerCase() === project.name.toLowerCase() ||
      mr.project?.toLowerCase() === project.code.toLowerCase()
    );
  };

  // Total MP across all active projects
  const totalActiveManpower = projects
    .filter(p => p.status === 'ACTIVE')
    .reduce((sum, p) => sum + (Number(p.manpowerCount) || 0), 0);

  // Filtered projects
  const term = searchTerm.trim().toLowerCase();
  const filteredProjects = projects.filter(p => {
    const matchSearch = !term || (
      p.code.toLowerCase().includes(term) ||
      p.name.toLowerCase().includes(term) ||
      p.projectType.toLowerCase().includes(term) ||
      (p.clientName || '').toLowerCase().includes(term) ||
      (p.location || '').toLowerCase().includes(term) ||
      (p.picName || '').toLowerCase().includes(term)
    );

    const matchType = selectedTypeFilter === 'ALL' || p.projectType === selectedTypeFilter;
    const matchStatus = selectedStatusFilter === 'ALL' || p.status === selectedStatusFilter;

    return matchSearch && matchType && matchStatus;
  });

  const getStatusBadge = (status: Project['status']) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Aktif Berjalan</span>;
      case 'PLANNING':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">Perencanaan</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300">Selesai</span>;
      case 'ON_HOLD':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">Ditunda (On Hold)</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase tracking-wider">
            <FolderKanban className="w-4 h-4" />
            <span>Modul Operasional & Proyek</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 font-serif">
            Setup & Master Project
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftarkan proyek baru (Nama, Jenis Proyek, & Jumlah MP / Manpower) yang terintegrasi langsung dengan modul Material Request (MR).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {canManage && (
            <button
              id="btn-add-project"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Project Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{projects.length}</div>
            <div className="text-xs text-slate-500 font-medium">Total Proyek Terdaftar</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {projects.filter(p => p.status === 'ACTIVE').length}
            </div>
            <div className="text-xs text-slate-500 font-medium">Proyek Aktif Berjalan</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-indigo-900">
              {totalActiveManpower} MP
            </div>
            <div className="text-xs text-slate-500 font-medium">Total Tenaga Kerja (Manpower)</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {materialRequests.length} MR
            </div>
            <div className="text-xs text-slate-500 font-medium">Permintaan Material Terkait</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto flex-1">
          <div className="w-full sm:w-80 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="project-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari Kode, Nama Proyek, Jenis, PIC..."
              className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="w-full sm:w-auto flex items-center gap-2">
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium"
            >
              <option value="ALL">Semua Status</option>
              <option value="ACTIVE">Aktif Berjalan</option>
              <option value="PLANNING">Perencanaan</option>
              <option value="COMPLETED">Selesai</option>
              <option value="ON_HOLD">Ditunda</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium self-end sm:self-center">
          Menampilkan <strong className="text-slate-800">{filteredProjects.length}</strong> dari {projects.length} proyek
        </div>
      </div>

      {/* Project Grid / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 text-base">Belum Ada Setup Proyek</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              {searchTerm 
                ? 'Tidak ada proyek yang cocok dengan filter pencarian Anda.' 
                : 'Buat master data proyek untuk menghubungkan permintaan Material Request (MR) dengan kebutuhan lapangan.'}
            </p>
            {canManage && !searchTerm && (
              <button
                onClick={handleOpenCreate}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Proyek Pertama</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3.5 w-12 text-center">No</th>
                  <th className="p-3.5 w-28">Kode Proyek</th>
                  <th className="p-3.5">Nama Project</th>
                  <th className="p-3.5">Jenis Project</th>
                  <th className="p-3.5 text-center">Jumlah MP</th>
                  <th className="p-3.5">Lokasi & Klien</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-center">MR Terkait</th>
                  <th className="p-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredProjects.map((proj, idx) => {
                  const linkedMRs = getProjectMRs(proj);
                  return (
                    <tr key={proj.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="p-3.5 text-center text-slate-400 font-mono">{idx + 1}</td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-950 border border-indigo-200 font-mono font-bold text-[11px]">
                          {proj.code}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 text-sm">{proj.name}</div>
                        {proj.picName && (
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            PIC: <strong>{proj.picName}</strong> {proj.picPhone ? `(${proj.picPhone})` : ''}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-medium text-[11px] inline-flex items-center gap-1.5 border border-slate-200">
                          <Layers className="w-3 h-3 text-slate-500" />
                          <span>{proj.projectType}</span>
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-900 font-bold text-[11px]">
                          <Users className="w-3.5 h-3.5 text-amber-600" />
                          <span>{proj.manpowerCount} MP</span>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-600 max-w-xs">
                        {proj.location && (
                          <div className="flex items-center gap-1 text-[11px] truncate">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{proj.location}</span>
                          </div>
                        )}
                        {proj.clientName && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5 truncate">
                            <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>Klien: {proj.clientName}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-center whitespace-nowrap">
                        {getStatusBadge(proj.status)}
                      </td>
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${linkedMRs.length > 0 ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-500'}`}>
                          {linkedMRs.length} MR
                        </span>
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {onOpenCreateMRForProject && (
                            <button
                              onClick={() => onOpenCreateMRForProject(proj)}
                              title="Buat Material Request (MR) untuk Proyek ini"
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedProject(proj)}
                            title="Lihat Detail & MR Terkait"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          {canManage && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(proj)}
                                title="Edit Setup Project"
                                className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(proj.id)}
                                title="Hapus Project"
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
                  <FolderKanban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Setup Project Baru</h3>
                  <p className="text-xs text-slate-400">Isi Nama Project, Jenis Project, dan Jumlah MP (Tenaga Kerja)</p>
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
                  <label className="font-bold block mb-1 text-slate-700">Kode Project: *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Contoh: PRJ-001"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                  <span className="text-[10px] text-slate-400">Kode unik proyek untuk integrasi MR</span>
                </div>

                <div>
                  <label className="font-bold block mb-1 text-slate-700">Nama Project: *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Pembangunan Gudang Logistik MM2100"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1 text-slate-700">Jenis Project: *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    {PROJECT_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {formType === 'Lainnya (Kustom)' && (
                    <input
                      type="text"
                      required
                      value={formCustomType}
                      onChange={(e) => setFormCustomType(e.target.value)}
                      placeholder="Masukkan jenis project kustom..."
                      className="w-full mt-2 p-2 bg-white border border-blue-300 rounded-lg"
                    />
                  )}
                </div>

                <div>
                  <label className="font-bold block mb-1 text-slate-700">Jumlah MP (Manpower / Tenaga Kerja): *</label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min={0}
                      value={formManpower}
                      onChange={(e) => setFormManpower(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-base text-amber-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Orang (MP)</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Kebutuhan tim teknis & pekerja lapangan</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Klien / Pemberi Kerja:</label>
                  <input
                    type="text"
                    value={formClient}
                    onChange={(e) => setFormClient(e.target.value)}
                    placeholder="Nama Klien / Perusahaan Pemberi Tugas"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Lokasi Proyek / Site:</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Contoh: Kawasan Industri GIIC Blok AA, Cikarang"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">PIC / Project Manager:</label>
                  <input
                    type="text"
                    value={formPicName}
                    onChange={(e) => setFormPicName(e.target.value)}
                    placeholder="Nama Site Manager / PM"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Kontak / No. HP PIC:</label>
                  <input
                    type="text"
                    value={formPicPhone}
                    onChange={(e) => setFormPicPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Status Proyek:</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  >
                    <option value="ACTIVE">Aktif Berjalan</option>
                    <option value="PLANNING">Perencanaan</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="ON_HOLD">Ditunda (On Hold)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700">Deskripsi / Ruang Lingkup Proyek:</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Catatan spesifikasi, lingkup pekerjaan, atau target penyelesaian..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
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
                  Simpan Project
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditModalOpen && projectToEdit && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-600/30 rounded-lg text-amber-400">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Edit Setup Project</h3>
                  <p className="text-xs text-slate-400">{projectToEdit.name} ({projectToEdit.code})</p>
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
                  <label className="font-bold block mb-1 text-slate-700">Kode Project: *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1 text-slate-700">Nama Project: *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold block mb-1 text-slate-700">Jenis Project: *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    {PROJECT_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {formType === 'Lainnya (Kustom)' && (
                    <input
                      type="text"
                      required
                      value={formCustomType}
                      onChange={(e) => setFormCustomType(e.target.value)}
                      placeholder="Masukkan jenis project kustom..."
                      className="w-full mt-2 p-2 bg-white border border-blue-300 rounded-lg"
                    />
                  )}
                </div>

                <div>
                  <label className="font-bold block mb-1 text-slate-700">Jumlah MP (Manpower): *</label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min={0}
                      value={formManpower}
                      onChange={(e) => setFormManpower(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-base text-amber-900"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Orang</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Klien / Pemberi Kerja:</label>
                  <input
                    type="text"
                    value={formClient}
                    onChange={(e) => setFormClient(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Lokasi Proyek / Site:</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="font-semibold block mb-1 text-slate-700">PIC / Site Manager:</label>
                  <input
                    type="text"
                    value={formPicName}
                    onChange={(e) => setFormPicName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Kontak PIC:</label>
                  <input
                    type="text"
                    value={formPicPhone}
                    onChange={(e) => setFormPicPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1 text-slate-700">Status Proyek:</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  >
                    <option value="ACTIVE">Aktif Berjalan</option>
                    <option value="PLANNING">Perencanaan</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="ON_HOLD">Ditunda (On Hold)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700">Deskripsi / Catatan:</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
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
                  Perbarui Project
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* DETAIL MODAL WITH CONNECTED MRS */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-600/30 rounded-lg text-blue-400">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">{selectedProject.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">Kode: {selectedProject.code} &bull; {selectedProject.projectType}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedProject(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Jenis Project</div>
                  <div className="font-bold text-slate-800 text-xs mt-0.5">{selectedProject.projectType}</div>
                </div>

                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <div className="text-[10px] font-bold text-amber-700 uppercase">Jumlah MP (Manpower)</div>
                  <div className="font-black text-amber-900 text-base mt-0.5">{selectedProject.manpowerCount} Orang</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Status</div>
                  <div className="mt-1">{getStatusBadge(selectedProject.status)}</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Klien</div>
                  <div className="font-semibold text-slate-800 text-xs mt-0.5 truncate">{selectedProject.clientName || '-'}</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Lokasi Site & PIC:</div>
                <div className="text-slate-800 font-medium">{selectedProject.location || '-'}</div>
                {selectedProject.picName && (
                  <div className="text-[11px] text-slate-600">
                    PIC Lapangan: <strong>{selectedProject.picName}</strong> {selectedProject.picPhone ? `(${selectedProject.picPhone})` : ''}
                  </div>
                )}
              </div>

              {/* Linked Material Requests */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <span>Material Request (MR) Terkait Proyek Ini</span>
                  </h4>
                  <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                    {getProjectMRs(selectedProject).length} MR
                  </span>
                </div>

                {getProjectMRs(selectedProject).length === 0 ? (
                  <div className="p-4 bg-slate-50 rounded-xl text-center text-slate-400 border border-slate-200">
                    Belum ada Material Request (MR) yang dibuat untuk proyek ini.
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-2">
                    {getProjectMRs(selectedProject).map(mr => (
                      <div key={mr.id} className="p-3 bg-slate-50 hover:bg-purple-50/50 rounded-xl border border-slate-200 flex items-center justify-between transition-colors">
                        <div>
                          <div className="font-mono font-bold text-blue-900">{mr.mrNumber}</div>
                          <div className="text-[10px] text-slate-500">
                            Diajukan oleh: {mr.requesterName} &bull; {mr.items?.length || 0} item &bull; {mr.requestDate}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            mr.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                            mr.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {mr.status}
                          </span>
                          {onViewMRDetails && (
                            <button
                              onClick={() => {
                                setSelectedProject(null);
                                onViewMRDetails(mr);
                              }}
                              className="p-1 bg-white hover:bg-slate-200 rounded border border-slate-300 text-slate-700 cursor-pointer"
                              title="Buka MR"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <div>
                  {onOpenCreateMRForProject && (
                    <button
                      onClick={() => {
                        const target = selectedProject;
                        setSelectedProject(null);
                        onOpenCreateMRForProject(target);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Buat MR untuk Proyek Ini</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-semibold cursor-pointer"
                >
                  Tutup
                </button>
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
              <h3 className="font-bold text-base text-slate-900">Hapus Setup Project Ini?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Proyek yang dihapus akan dilepaskan dari daftar referensi MR. Tindakan ini tidak dapat dipulihkan.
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
                Ya, Hapus Project
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
