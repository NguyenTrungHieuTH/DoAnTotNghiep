import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { api } from '../../utils/apiClient';

const StockTransaction = () => {
  const [transactions, setTransactions] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    const trans = await api.get('/stock-transactions');
    setTransactions(trans || []);
  };

  const filtered = transactions.filter(t => {
    const matchType = filterType === 'all' || t.type === filterType;
    const matchSearch = t.medicineName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchSearch;
  });

  const stats = {
    totalImport: transactions.filter(t => t.type === 'import').reduce((sum, t) => sum + t.totalCost, 0),
    totalExport: transactions.filter(t => t.type === 'export').reduce((sum, t) => sum + (t.quantity * t.costPerUnit), 0),
    importCount: transactions.filter(t => t.type === 'import').length,
    exportCount: transactions.filter(t => t.type === 'export').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lịch sử nhập/xuất kho</h1>
        <p className="text-slate-500 text-sm mt-1">Theo dõi biến động tồn kho theo thời gian</p>
      </div>

      

      {/* Filter */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search size={20} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm tên thuốc..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="input-shell"
          />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-4 py-2 border border-slate-300 rounded-xl bg-white/90">
          <option value="all">Tất cả</option>
          <option value="import">Nhập kho</option>
          <option value="export">Xuất kho</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-shell overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="p-3 text-left">Loại</th>
              <th className="p-3 text-left">Thuốc</th>
              <th className="p-3 text-left">Số lượng</th>
              <th className="p-3 text-left">Đơn giá</th>
              <th className="p-3 text-left">Tổng tiền</th>
              <th className="p-3 text-left">Ghi chú</th>
              <th className="p-3 text-left">Thời gian</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="7" className="p-3 text-center text-slate-500">Không có giao dịch nào</td></tr>
            ) : (
              filtered.map(t => (
                <tr key={t.id} className={`table-row ${t.type === 'import' ? 'bg-blue-50/60' : 'bg-green-50/60'}`}>
                  <td className="p-3">
                    <span className={`badge ${t.type === 'import' ? 'bg-blue-200 text-blue-800' : 'bg-green-200 text-green-800'}`}>
                      {t.type === 'import' ? 'NHẬP' : 'XUẤT'}
                    </span>
                  </td>
                  <td className="p-3 font-medium">{t.medicineName}</td>
                  <td className="p-3">{t.quantity}</td>
                  <td className="p-3">{t.costPerUnit.toLocaleString('vi-VN')} VND</td>
                  <td className="p-3 font-semibold">{t.totalCost.toLocaleString('vi-VN')} VND</td>
                  <td className="p-3 text-gray-600">{t.expiryDate || t.reason || '-'}</td>
                  <td className="p-3 text-gray-600">{new Date(t.createdAt).toLocaleString('vi-VN')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockTransaction;
