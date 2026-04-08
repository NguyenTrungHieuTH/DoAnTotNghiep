import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../utils/apiClient';

const ImportMedicine = () => {
  const [medicines, setMedicines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [formName, setFormName] = useState('');
  const [formUnit, setFormUnit] = useState('viên');
  const [formQuantity, setFormQuantity] = useState('');
  const [formCostPerUnit, setFormCostPerUnit] = useState('');
  const [formExpiryDate, setFormExpiryDate] = useState('');
  const [formSupplier, setFormSupplier] = useState('');

  useEffect(() => {
    loadMedicines();
    loadTransactions();
  }, []);

  const loadMedicines = async () => {
    const data = await api.get('/medicines');
    setMedicines(data || []);
  };

  const loadTransactions = async () => {
    const data = await api.get('/stock-transactions?type=import');
    setTransactions(data || []);
  };

  const openModal = () => {
    setFormName('');
    setFormUnit('viên');
    setFormQuantity('');
    setFormCostPerUnit('');
    setFormExpiryDate('');
    setFormSupplier('');
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleImport = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formQuantity || !formCostPerUnit || !formExpiryDate || !formSupplier.trim()) return;

    const quantity = parseInt(formQuantity);
    const costPerUnit = parseInt(formCostPerUnit);
    const nameTrimmed = formName.trim();
    await api.post('/stock-transactions', {
      type: 'import',
      medicineName: nameTrimmed,
      unit: formUnit.trim(),
      quantity,
      costPerUnit,
      expiryDate: formExpiryDate,
      supplier: formSupplier.trim()
    });

    await loadMedicines();
    await loadTransactions();

    closeModal();
  };

  return (
    <div className="space-y-6">
      <div className="panel-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nhập Hàng</h1>
          <p className="text-slate-500 text-sm mt-1">Tạo phiếu nhập và cập nhật tồn kho</p>
        </div>
        <div>
        <button onClick={openModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
          <Plus size={16} /> Nhập thuốc mới
        </button>
        </div>
      </div>

      <div className="panel p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Danh sách từng lần nhập</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="table-head">
              <tr>
                <th className="p-3 text-left">Thuốc</th>
                <th className="p-3 text-left">Số lượng</th>
                <th className="p-3 text-left">Giá/đơn vị</th>
                <th className="p-3 text-left">Tổng tiền</th>
                <th className="p-3 text-left">Hạn sử dụng</th>
                <th className="p-3 text-left">Nhà cung cấp</th>
                <th className="p-3 text-left">Ngày nhập</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const importTrans = transactions;
                return importTrans.length === 0 ? (
                  <tr><td colSpan="7" className="p-3 text-center text-slate-500">Chưa có lần nhập nào</td></tr>
                ) : (
                  importTrans.map(t => (
                    <tr key={t.id} className="table-row">
                      <td className="p-3 font-medium">{t.medicineName}</td>
                      <td className="p-3">{t.quantity}</td>
                      <td className="p-3">{t.costPerUnit.toLocaleString('vi-VN')} VND</td>
                      <td className="p-3 font-semibold">{t.totalCost.toLocaleString('vi-VN')} VND</td>
                      <td className="p-3">{t.expiryDate ? String(t.expiryDate).slice(0, 10) : ''}</td>
                      <td className="p-3">{t.supplier}</td>
                      <td className="p-3">{new Date(t.createdAt).toLocaleString('vi-VN')}</td>
                    </tr>
                  ))
                );
              })()}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeModal}></div>
          <form onSubmit={handleImport} className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Nhập thuốc mới</h2>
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
                  <label className="block text-sm text-gray-700 mb-1">Số lượng</label>
                  <input type="number" min="1" value={formQuantity} onChange={e => setFormQuantity(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Giá/đơn vị (VND)</label>
                  <input type="number" min="0" value={formCostPerUnit} onChange={e => setFormCostPerUnit(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Hạn dùng</label>
                  <input type="date" value={formExpiryDate} onChange={e => setFormExpiryDate(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" required />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Nhà cung cấp</label>
                <input value={formSupplier} onChange={e => setFormSupplier(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" required />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={closeModal} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Nhập</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ImportMedicine;
