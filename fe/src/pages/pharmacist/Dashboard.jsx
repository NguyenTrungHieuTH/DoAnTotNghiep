import React, { useEffect, useState } from 'react';
import { medicalRecordsService } from '../../utils/medicalRecordsService';
import { api } from '../../utils/apiClient';
import { Eye, RotateCcw } from 'lucide-react';

const PharmacistDashboard = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewingPrescription, setViewingPrescription] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    loadPendingPrescriptions();
  }, []);

  const loadPendingPrescriptions = async () => {
    const allRecords = await medicalRecordsService.getAllRecords();
    const pending = allRecords
      .filter(r => Array.isArray(r.prescriptions) && r.prescriptions.length > 0 && !r.pharmacistFulfilled)
      .map(r => ({
        id: r.id,
        owner: r.patient?.owner || 'Khách lẻ',
        petName: r.patient?.petName || '',
        serviceLabel: r.service?.label || 'Khám bệnh',
        doctor: r.doctor || '',
        prescriptions: r.prescriptions,
        diagnosis: r.diagnosis || '',
        createdAt: r.createdAt,
        raw: r
      }));
    setPrescriptions(pending);
  };

  const openDetailModal = (prescription) => {
    setViewingPrescription(prescription);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setViewingPrescription(null);
  };

  const handleFulfill = async (prescription) => {
    if (isProcessing) return;

    try {
      setIsProcessing(true);

      const medicines = await api.get('/medicines');

      for (const rx of prescription.prescriptions) {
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

      // Trừ tồn kho và ghi giao dịch xuất
      const dispensedMedicines = [];
      let totalMedicinesCost = 0;
      for (const rx of prescription.prescriptions) {
        const stockMed = medicines.find(m => m.name === rx.name);
        if (!stockMed) {
          continue;
        }

        const quantityNeeded = parseInt(rx.quantity || 0, 10) || 0;
        const costPerUnit = stockMed.costPerUnit || 0;
        const totalCost = quantityNeeded * costPerUnit;

        dispensedMedicines.push({
          name: stockMed.name,
          quantity: quantityNeeded,
          unit: stockMed.unit,
          costPerUnit,
          cost: totalCost
        });
        totalMedicinesCost += totalCost;

        await api.post('/stock-transactions', {
          type: 'export',
          medicineId: stockMed.id,
          quantity: quantityNeeded,
          costPerUnit: costPerUnit,
          reason: `Cap phat don thuoc cho ${prescription.owner}${prescription.petName ? ` - thu nuoi ${prescription.petName}` : ''}`
        });
      }

      // Cập nhật hồ sơ bệnh án là đã được dược sĩ cấp phát
      await medicalRecordsService.updateRecord(prescription.id, {
        pharmacistFulfilled: true,
        pharmacistFulfilledAt: new Date().toISOString(),
        dispensedMedicines,
        totalMedicinesCost
      });

      setPrescriptions(prev => prev.filter(p => p.id !== prescription.id));
      closeDetailModal();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="panel p-6 mt-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Đơn thuốc chờ cấp phát</h1>
          <p className="text-slate-500 text-sm mt-1">Quản lý và cấp phát thuốc cho bệnh nhân</p>
        </div>
        <button
          onClick={loadPendingPrescriptions}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition-all"
        >
          <RotateCcw size={16} /> Làm mới hàng chờ
        </button>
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
                        onClick={() => openDetailModal(p)}
                        disabled={isProcessing}
                      >
                        <Eye size={16} /> Xem & Cấp phát
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && viewingPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeDetailModal}></div>
          <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900">Chi tiết đơn thuốc</h2>
              <button onClick={closeDetailModal} className="p-1 hover:bg-slate-100 rounded">✕</button>
            </div>

            <div className="space-y-4 text-sm">
              {/* Thông tin bệnh nhân */}
              <div className="border-b pb-4">
                <p className="text-slate-600 font-medium mb-2">Thông tin bệnh nhân</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-500 text-xs">Khách hàng:</span>
                    <div className="font-semibold text-slate-900">{viewingPrescription.owner}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs">Thú nuôi:</span>
                    <div className="font-semibold text-slate-900">{viewingPrescription.petName || '-'}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs">Bác sĩ:</span>
                    <div className="font-semibold text-slate-900">{viewingPrescription.doctor || '-'}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs">Dịch vụ:</span>
                    <div className="font-semibold text-slate-900">{viewingPrescription.serviceLabel}</div>
                  </div>
                </div>
              </div>

              {/* Chẩn đoán */}
              {viewingPrescription.diagnosis && (
                <div className="border-b pb-4">
                  <p className="text-slate-600 font-medium mb-2">Chẩn đoán</p>
                  <p className="text-slate-700 bg-slate-50 p-3 rounded">{viewingPrescription.diagnosis}</p>
                </div>
              )}

              {/* Danh sách thuốc */}
              <div className="border-b pb-4">
                <p className="text-slate-600 font-medium mb-3">Danh sách thuốc cấp phát</p>
                <div className="space-y-2">
                  {viewingPrescription.prescriptions.map((m, idx) => (
                    <div key={idx} className="bg-blue-50 border border-blue-200 p-3 rounded">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-blue-900">{m.name}</p>
                          <p className="text-xs text-slate-600 mt-1">Liều lượng: {m.dosage || 'Chưa xác định'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-700">Số lượng: {m.quantity}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Thời gian */}
              <div className="text-xs text-slate-500">
                <p>Thời gian lập đơn: {new Date(viewingPrescription.createdAt).toLocaleString('vi-VN')}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeDetailModal}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-all"
              >
                Huỷ bỏ
              </button>
              <button
                onClick={() => handleFulfill(viewingPrescription)}
                disabled={isProcessing}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                {isProcessing ? 'Đang cấp phát...' : 'Xác nhận cấp phát'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacistDashboard;
