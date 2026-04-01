import React, { useEffect, useState } from 'react';
import { medicalRecordsService } from '../../utils/medicalRecordsService';

const PharmacistDashboard = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadPendingPrescriptions();
  }, []);

  const loadPendingPrescriptions = () => {
    const allRecords = medicalRecordsService.getAllRecords();
    const pending = allRecords
      .filter(r => Array.isArray(r.prescriptions) && r.prescriptions.length > 0 && !r.pharmacistFulfilled)
      .map(r => ({
        id: r.id,
        owner: r.patient?.owner || 'Khách lẻ',
        petName: r.patient?.petName || '',
        serviceLabel: r.service?.label || 'Khám bệnh',
        doctor: r.doctor || '',
        prescriptions: r.prescriptions,
        createdAt: r.createdAt,
        raw: r
      }));
    setPrescriptions(pending);
  };

  const handleFulfill = async (id) => {
    if (isProcessing) return;

    const item = prescriptions.find(p => p.id === id);
    if (!item) return;

    const confirm = window.confirm(`Xác nhận cấp phát thuốc cho khách hàng ${item.owner}${item.petName ? ` - thú nuôi ${item.petName}` : ''}?`);
    if (!confirm) return;

    try {
      setIsProcessing(true);

      // Kiểm tra tồn kho
      const medicines = JSON.parse(localStorage.getItem('medicines') || '[]');

      for (const rx of item.prescriptions) {
        const stockMed = medicines.find(m => m.name === rx.name);
        const quantityNeeded = parseInt(rx.quantity || 0, 10) || 0;
        if (!stockMed) {
          alert(`Không tìm thấy thuốc "${rx.name}" trong kho. Vui lòng nhập kho trước.`);
          setIsProcessing(false);
          return;
        }
        if (stockMed.quantity < quantityNeeded) {
          alert(`Kho không đủ số lượng cho thuốc "${rx.name}". Cần ${quantityNeeded} nhưng chỉ còn ${stockMed.quantity}.`);
          setIsProcessing(false);
          return;
        }
      }

      // Trừ tồn kho và ghi giao dịch xuất, đồng thời gom tổng tiền thuốc cho ca này
      const nowDate = new Date().toLocaleDateString('vi-VN');
      const nowTime = new Date().toLocaleTimeString('vi-VN');
      const transactions = JSON.parse(localStorage.getItem('stock_transactions') || '[]');
      const dispensedMedicines = [];
      let totalMedicinesCost = 0;

      const updatedMedicines = medicines.map(m => {
        const rx = item.prescriptions.find(pm => pm.name === m.name);
        if (!rx) return m;

        const quantityNeeded = parseInt(rx.quantity || 0, 10) || 0;
        const costPerUnit = m.costPerUnit || 0;
        const totalCost = quantityNeeded * costPerUnit;

        // Ghi nhận chi tiết thuốc đã cấp phát cho ca này
        dispensedMedicines.push({
          name: m.name,
          quantity: quantityNeeded,
          unit: m.unit,
          costPerUnit,
          cost: totalCost
        });
        totalMedicinesCost += totalCost;

        transactions.push({
          id: Date.now() + Math.random(),
          type: 'export',
          medicineName: m.name,
          quantity: quantityNeeded,
          costPerUnit: costPerUnit,
          totalCost: totalCost,
          reason: `Cấp phát đơn thuốc cho ${item.owner}${item.petName ? ` - thú nuôi ${item.petName}` : ''}`,
          date: nowDate,
          time: nowTime
        });

        return {
          ...m,
          quantity: Math.max(0, m.quantity - quantityNeeded)
        };
      });

      localStorage.setItem('medicines', JSON.stringify(updatedMedicines));
      localStorage.setItem('stock_transactions', JSON.stringify(transactions));

      // Cập nhật hồ sơ bệnh án là đã được dược sĩ cấp phát
      medicalRecordsService.updateRecord(item.id, {
        pharmacistFulfilled: true,
        pharmacistFulfilledAt: new Date().toISOString(),
        dispensedMedicines,
        totalMedicinesCost
      });

      // Xóa khỏi danh sách chờ
      setPrescriptions(prev => prev.filter(p => p.id !== id));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel p-6 mt-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Đơn thuốc chờ cấp phát</h1>
          <p className="text-slate-500 text-sm mt-1">Quản lý và cấp phát thuốc cho bệnh nhân</p>
        </div>
      </div>

      <div className="table-shell">
        {prescriptions.length === 0 ? (
          <div className="p-8 text-center text-slate-500 flex flex-col items-center">
            <span className="text-4xl mb-3">📝</span>
            <p>Không có đơn thuốc nào chờ cấp phát.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="table-head">
                  <th className="px-6 py-4 font-medium">Khách hàng</th>
                  <th className="px-6 py-4 font-medium">Thú nuôi</th>
                  <th className="px-6 py-4 font-medium">Dịch vụ</th>
                  <th className="px-6 py-4 font-medium">Bác sĩ</th>
                  <th className="px-6 py-4 font-medium">Đơn thuốc gồm</th>
                  <th className="px-6 py-4 font-medium">Thời gian</th>
                  <th className="px-6 py-4 font-medium text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prescriptions.map(p => (
                  <tr key={p.id} className="table-row">
                    <td className="px-6 py-4 font-medium text-slate-800">{p.owner}</td>
                    <td className="px-6 py-4 text-slate-600">{p.petName || '-'}</td>
                    <td className="px-6 py-4 text-slate-600">{p.serviceLabel}</td>
                    <td className="px-6 py-4 text-slate-600">{p.doctor || '-'}</td>
                    <td className="px-6 py-4">
                      <div className="space-y-1.5">
                        {p.prescriptions.map((m, idx) => (
                          <div key={m.name} className="flex items-center gap-2 text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                            <span className="font-semibold text-blue-600">{m.name}</span>
                            <span className="text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-md lg:ml-auto">SL: {m.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(p.createdAt).toLocaleString('vi-VN')}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5 transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => handleFulfill(p.id)}
                        disabled={isProcessing}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        Cấp phát ngay
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PharmacistDashboard;
