import React, { useState, useEffect } from 'react';
import { Search, Eye } from 'lucide-react';
import { medicalRecordsService } from '../../utils/medicalRecordsService';

const PharmacistPrescriptionHistory = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewPrescription, setViewPrescription] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      const allRecords = await medicalRecordsService.getAllRecords();
      const history = allRecords
      .filter(r => Array.isArray(r.prescriptions) && r.prescriptions.length > 0 && r.pharmacistFulfilled)
      .map(r => ({
        id: r.id,
        owner: r.patient?.owner || 'Khách lẻ',
        petName: r.patient?.petName || '',
        doctor: r.doctor || '',
        serviceLabel: r.service?.label || 'Khám bệnh',
        prescriptions: r.prescriptions,
        diagnosis: r.diagnosis,
        createdAt: r.createdAt,
        fulfilledAt: r.pharmacistFulfilledAt,
        raw: r
      }))
      .sort((a, b) => (b.fulfilledAt || '').localeCompare(a.fulfilledAt || ''));
      setPrescriptions(history);
    };
    loadHistory();
  }, []);

  const filteredPrescriptions = prescriptions.filter(p => {
    const term = searchTerm.toLowerCase();
    return (
      p.owner.toLowerCase().includes(term) ||
      (p.petName || '').toLowerCase().includes(term) ||
      (p.doctor || '').toLowerCase().includes(term) ||
      (p.diagnosis || '').toLowerCase().includes(term) ||
      p.prescriptions.some(m => m.name.toLowerCase().includes(term))
    );
  });

  const openViewModal = (prescription) => {
    setViewPrescription(prescription);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setViewPrescription(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Lịch sử phát thuốc</h1>

      {/* Search */}
      <div className="mb-6 relative">
        <Search size={20} className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Tìm kiếm theo khách hàng, thú nuôi, bác sĩ, chẩn đoán hoặc tên thuốc..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded shadow overflow-hidden">
        {filteredPrescriptions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Không có lịch sử phát thuốc
          </div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-3 text-left">Khách hàng</th>
                <th className="p-3 text-left">Thú nuôi</th>
                <th className="p-3 text-left">Dịch vụ</th>
                <th className="p-3 text-left">Bác sĩ</th>
                <th className="p-3 text-left">Số loại thuốc</th>
                <th className="p-3 text-left">Chẩn đoán</th>
                <th className="p-3 text-left">Thời gian khám</th>
                <th className="p-3 text-left">Thời gian phát</th>
                <th className="p-3 text-left">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredPrescriptions.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-medium">{p.owner}</td>
                  <td className="p-3">{p.petName || '-'}</td>
                  <td className="p-3">{p.serviceLabel}</td>
                  <td className="p-3">{p.doctor || '-'}</td>
                  <td className="p-3">{p.prescriptions.length} loại</td>
                  <td className="p-3 text-gray-600">{p.diagnosis || '-'}</td>
                  <td className="p-3 text-gray-600">{new Date(p.createdAt).toLocaleString('vi-VN')}</td>
                  <td className="p-3 text-gray-600">{p.fulfilledAt ? new Date(p.fulfilledAt).toLocaleString('vi-VN') : '-'}</td>
                  <td className="p-3">
                    <button
                      onClick={() => openViewModal(p)}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                    >
                      <Eye size={16} /> Xem
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View Modal */}
      {showViewModal && viewPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeViewModal}></div>
          <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Chi tiết đơn thuốc</h2>
              <button onClick={closeViewModal} className="p-1 hover:bg-gray-100 rounded">✕</button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <span className="text-gray-600">Khách hàng:</span>
                <div className="font-semibold">{viewPrescription.owner}</div>
              </div>
              <div>
                <span className="text-gray-600">Thú nuôi:</span>
                <div className="font-semibold">{viewPrescription.petName || '-'}</div>
              </div>
              <div>
                <span className="text-gray-600">Bác sĩ:</span>
                <div className="font-semibold">{viewPrescription.doctor || '-'}</div>
              </div>
              <div>
                <span className="text-gray-600">Danh sách thuốc:</span>
                <div className="mt-2 space-y-1">
                  {viewPrescription.prescriptions.map((m, idx) => (
                    <div key={idx} className="bg-gray-50 p-2 rounded">
                      <div className="font-medium">{m.name}</div>
                      <div className="text-xs text-gray-600">SL: {m.quantity}{m.dosage ? ` • Liều: ${m.dosage}` : ''}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-600">Nhận đơn lúc:</span>
                  <div className="font-semibold">{new Date(viewPrescription.createdAt).toLocaleString('vi-VN')}</div>
                </div>
                <div>
                  <span className="text-gray-600">Phát lúc:</span>
                  <div className="font-semibold">{viewPrescription.fulfilledAt ? new Date(viewPrescription.fulfilledAt).toLocaleString('vi-VN') : '-'}</div>
                </div>
              </div>
              <div>
                <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">
                  Đã phát
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button onClick={closeViewModal} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacistPrescriptionHistory;
