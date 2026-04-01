import React, { useState, useMemo } from 'react'
import { Search, ChevronDown, Calendar, Stethoscope, FileText } from 'lucide-react'

const CustomerExaminationHistory = () => {
    const [examinationRecords, setExaminationRecords] = useState([
        {
            id: 1,
            petName: 'Mèo Miêu',
            date: '2026-02-15',
            time: '14:00',
            doctor: 'Dr. Nguyễn Văn A',
            reason: 'Tiêm phòng định kỳ',
            symptoms: 'Vui vẻ, vận động bình thường',
            diagnosis: 'Khỏe mạnh',
            treatmentPlan: 'Tiêm phòng defenderplus, theo dõi sau 1 tuần',
            prescriptions: [
                { name: 'Antibiotics', dosage: '250mg', quantity: '10 viên' }
            ],
            notes: 'Mèo ăn uống bình thường'
        },
        {
            id: 2,
            petName: 'Chó Vàng',
            date: '2026-01-28',
            time: '10:30',
            doctor: 'Dr. Trần Thị B',
            reason: 'Kiểm tra sức khỏe định kỳ',
            symptoms: 'Hơi uống nước nhiều',
            diagnosis: 'Tình trạng quá cân, cần kiểm soát chế độ ăn',
            treatmentPlan: 'Giảm ăn, tăng tập luyện, tái khám sau 1 tháng',
            prescriptions: [],
            notes: 'Chó cần bớt ăn để không bị béo phì'
        },
        {
            id: 3,
            petName: 'Mèo Miêu',
            date: '2025-12-10',
            time: '09:00',
            doctor: 'Dr. Nguyễn Văn A',
            reason: 'Tình trạng chảy nước mắt',
            symptoms: 'Chảy nước mắt liên tục, mắt đỏ',
            diagnosis: 'Viêm kết mạc nhẹ',
            treatmentPlan: 'Nhỏ thuốc mắt hàng ngày, tái khám sau 3 ngày',
            prescriptions: [
                { name: 'Nhỏ mắt', dosage: '2 lần/ngày', quantity: '1 lọ' }
            ],
            notes: 'Theo dõi tình trạng chảy nước mắt hàng ngày'
        }
    ])
    const [searchTerm, setSearchTerm] = useState('')
    const [expandedId, setExpandedId] = useState(null)
    const [selectedStatus, setSelectedStatus] = useState('all')

    const filteredRecords = useMemo(() => {
        return examinationRecords.filter(record => {
            const matchesSearch = record.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 record.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 record.reason.toLowerCase().includes(searchTerm.toLowerCase())
            return matchesSearch
        }).sort((a, b) => new Date(b.date) - new Date(a.date))
    }, [examinationRecords, searchTerm])

    const getPetIcon = (petName) => {
        return petName.includes('Mèo') ? '🐱' : '🐕'
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        return date.toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' })
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Lịch sử khám</h1>
                <p className="text-slate-500 mt-1">Xem chi tiết tất cả các lần khám của thú nuôi</p>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên thú nuôi, bác sĩ, hoặc lý do khám..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-shell"
                />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Tổng số lần khám</p>
                    <p className="text-2xl font-bold text-blue-700">{examinationRecords.length}</p>
                </div>
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Số thú nuôi</p>
                    <p className="text-2xl font-bold text-emerald-600">{new Set(examinationRecords.map(r => r.petName)).size}</p>
                </div>
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Lần khám gần nhất</p>
                    <p className="text-lg font-bold text-amber-600">{formatDate(examinationRecords[0]?.date)}</p>
                </div>
            </div>

            {/* Examination Records */}
            <div className="space-y-3">
                {filteredRecords.length === 0 ? (
                    <div className="panel p-12 text-center">
                        <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                        <p className="text-slate-500 text-lg">Không có lịch sử khám nào</p>
                    </div>
                ) : (
                    filteredRecords.map((record) => (
                        <div key={record.id} className="panel overflow-hidden hover:shadow-md transition">
                            {/* Header */}
                            <button
                                onClick={() => setExpandedId(expandedId === record.id ? null : record.id)}
                                className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition"
                            >
                                <div className="flex items-center gap-4 flex-1 text-left">
                                    <div className="text-3xl">{getPetIcon(record.petName)}</div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-lg font-semibold text-gray-900">{record.petName}</h3>
                                            <span className="badge bg-blue-100 text-blue-800">Khám bệnh</span>
                                        </div>
                                        <div className="flex gap-4 mt-1 flex-wrap">
                                            <p className="flex items-center gap-1 text-sm text-gray-600">
                                                <Calendar size={14} /> {formatDate(record.date)}
                                            </p>
                                            <p className="flex items-center gap-1 text-sm text-gray-600">
                                                <Stethoscope size={14} /> {record.doctor}
                                            </p>
                                        </div>
                                        <p className="text-sm text-gray-700 mt-2 font-medium">{record.reason}</p>
                                    </div>
                                </div>
                                <ChevronDown 
                                    size={20} 
                                    className={`text-slate-400 transition transform ${expandedId === record.id ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {/* Details */}
                            {expandedId === record.id && (
                                <div className="border-t border-slate-200 bg-slate-50 p-4 space-y-4">
                                    {/* Symptoms */}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-2">Triệu chứng</h4>
                                        <p className="text-gray-700 bg-white p-3 rounded-xl border border-slate-200">{record.symptoms}</p>
                                    </div>

                                    {/* Diagnosis */}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-2">Chẩn đoán</h4>
                                        <p className="text-gray-700 bg-white p-3 rounded-xl border border-slate-200">{record.diagnosis}</p>
                                    </div>

                                    {/* Treatment Plan */}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-2">Kế hoạch điều trị</h4>
                                        <p className="text-gray-700 bg-white p-3 rounded-xl border border-slate-200 whitespace-pre-wrap">{record.treatmentPlan}</p>
                                    </div>

                                    {/* Prescriptions */}
                                    {record.prescriptions.length > 0 && (
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-2">Đơn thuốc</h4>
                                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                                {record.prescriptions.map((rx, idx) => (
                                                    <div key={idx} className={`p-3 ${idx > 0 ? 'border-t border-slate-200' : ''}`}>
                                                        <p className="font-medium text-gray-900">{rx.name}</p>
                                                        <p className="text-sm text-gray-600">Liều lượng: {rx.dosage} — Số lượng: {rx.quantity}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Notes */}
                                    {record.notes && (
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-2">Ghi chú</h4>
                                            <p className="text-gray-700 bg-amber-50 p-3 rounded-xl border border-amber-200">{record.notes}</p>
                                        </div>
                                    )}

                                    {/* Time Info */}
                                    <div className="bg-slate-100 rounded-xl p-3 text-sm text-slate-600">
                                        <p>🕒 Giờ khám: {record.time}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default CustomerExaminationHistory
