import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit3, Trash2 } from 'lucide-react';
import { api } from '../../utils/apiClient';

const MedicineStock = () => {
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formId, setFormId] = useState(null);
  const [formName, setFormName] = useState('');
  const [formUnit, setFormUnit] = useState('viên');
  const [formCostPerUnit, setFormCostPerUnit] = useState('');
  const [formNote, setFormNote] = useState('');

  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = async () => {
    const data = await api.get('/medicines');
    setMedicines(data || []);
  };

  const filtered = medicines.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openCreateModal = () => {
    setFormId(null);
    setFormName('');
    setFormUnit('viên');
    setFormCostPerUnit('');
    setFormNote('');
    setShowModal(true);
  };

  const openEditModal = (med) => {
    setFormId(med.id);
    setFormName(med.name);
    setFormUnit(med.unit);
    setFormCostPerUnit(med.costPerUnit || '');
    setFormNote(med.note || '');
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formUnit.trim()) return;

    if (formId) {
      const updated = await api.put(`/medicines/${formId}`, {
        name: formName.trim(),
        unit: formUnit.trim(),
        costPerUnit: parseInt(formCostPerUnit) || 0,
        note: formNote.trim()
      });
      setMedicines(prev => prev.map(m => m.id === formId ? updated : m));
    } else {
      const created = await api.post('/medicines', {
        name: formName.trim(),
        unit: formUnit.trim(),
        quantity: 0,
        costPerUnit: parseInt(formCostPerUnit) || 0,
        note: formNote.trim()
      });
      setMedicines(prev => [created, ...prev]);
    }
    closeModal();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thuốc này?')) return;
    await api.delete(`/medicines/${id}`);
    setMedicines(prev => prev.filter(m => m.id !== id));
  };

  const totalValue = medicines.reduce((sum, m) => sum + (m.quantity * (m.costPerUnit || 0)), 0);
  const lowStockCount = medicines.filter(m => m.quantity < 50).length;

  return (
    <div className="space-y-6">
      <div className="panel-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kho thuốc</h1>
          <p className="text-slate-500 text-sm mt-1">Theo dõi tồn kho và giá trị thuốc</p>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-sm text-slate-500">
          <span>Tổng tồn kho: <strong className="text-slate-900">{medicines.length}</strong></span>
          <span>Thiếu hàng: <strong className="text-red-600">{lowStockCount}</strong></span>
        </div>
      </div>


      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search size={20} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm tên thuốc..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="input-shell"
          />
        </div>
        <button onClick={openCreateModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
          <Plus size={16} /> Thêm thuốc
        </button>
      </div>
      <div className="table-shell overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="p-3 text-left">Tên thuốc</th>
              <th className="p-3 text-left">Đơn vị</th>
              <th className="p-3 text-left">Tồn kho</th>
              <th className="p-3 text-left">Giá/đơn vị</th>
              <th className="p-3 text-left">Tổng value</th>
              <th className="p-3 text-left">Ghi chú</th>
              <th className="p-3 text-left">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(med => (
              <tr key={med.id} className={`table-row ${med.quantity < 50 ? 'bg-red-50/60' : ''}`}>
                <td className="p-3 font-medium">{med.name}</td>
                <td className="p-3">{med.unit}</td>
                <td className="p-3">
                  <span className={med.quantity < 50 ? 'text-red-600 font-bold' : ''}>
                    {med.quantity}
                  </span>
                </td>
                <td className="p-3">{(med.costPerUnit || 0).toLocaleString('vi-VN')} VND</td>
                <td className="p-3 font-semibold">{(med.quantity * (med.costPerUnit || 0)).toLocaleString('vi-VN')} VND</td>
                <td className="p-3 text-gray-600 text-xs">{med.note}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => openEditModal(med)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1 hover:bg-gray-100">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => handleDelete(med.id)} className="px-2 py-1 bg-red-50 border rounded text-sm text-red-700 flex items-center gap-1 hover:bg-red-100">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-slate-500">Không có thuốc nào</div>
        )}
      </div>
      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeModal}></div>
          <form onSubmit={handleSave} className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">{formId ? 'Sửa thuốc' : 'Thêm thuốc'}</h2>
              <button type="button" onClick={closeModal} className="p-1 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Tên thuốc</label>
                <input value={formName} onChange={e => setFormName(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Đơn vị</label>
                  <input value={formUnit} onChange={e => setFormUnit(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Giá/đơn vị (VND)</label>
                  <input type="number" min="0" value={formCostPerUnit} onChange={e => setFormCostPerUnit(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Ghi chú</label>
                <input value={formNote} onChange={e => setFormNote(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={closeModal} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MedicineStock;
