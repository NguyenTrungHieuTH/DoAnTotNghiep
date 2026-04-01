import React, { useState, useMemo } from 'react'
import { Search, Plus, Eye, Edit3, Trash2 } from 'lucide-react'

const AdminMedicalRecords = () => {
    const [records, setRecords] = useState([
        {
            id: 1,
            petName: 'Mèo Miêu',
            owner: 'Nguyễn Văn A',
            date: '2026-02-15',
            doctor: 'Dr. Nguyễn Văn A',
            diagnosis: 'Khỏe mạnh',
            treatmentPlan: 'Tiêm phòng'
        },
        {
            id: 2,
            petName: 'Chó Vàng',
            owner: 'Trần Thị B',
            date: '2026-01-28',
            doctor: 'Dr. Trần Thị B',
            diagnosis: 'Tình trạng quá cân',
            treatmentPlan: 'Giảm ăn, tăng tập luyện'
        },
        {
            id: 3,
            petName: 'Mèo Miêu',
            owner: 'Nguyễn Văn A',
            date: '2025-12-10',
            doctor: 'Dr. Nguyễn Văn A',
            diagnosis: 'Viêm kết mạc nhẹ',
            treatmentPlan: 'Nhỏ thuốc mắt hàng ngày'
        }
    ])
    
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedRecord, setSelectedRecord] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        petName: '',
        owner: '',
        date: '',
        doctor: '',
        diagnosis: '',
        treatmentPlan: ''
    })
    const [editingId, setEditingId] = useState(null)

    const filteredRecords = useMemo(() => {
        return records.filter(record =>
            record.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.owner.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => new Date(b.date) - new Date(a.date))
    }, [records, searchTerm])

    const openAdd = () => {
        setEditingId(null)
        setFormData({ petName: '', owner: '', date: '', doctor: '', diagnosis: '', treatmentPlan: '' })
        setShowModal(true)
    }

    const openEdit = (record) => {
        setEditingId(record.id)
        setFormData(record)
        setShowModal(true)
    }

    const handleSave = () => {
        if (!formData.petName || !formData.owner || !formData.date || !formData.doctor) {
            alert('Vui lòng điền đầy đủ thông tin')
            return
        }

        if (editingId) {
            setRecords(prev => prev.map(r => r.id === editingId ? { ...r, ...formData } : r))
        } else {
            setRecords(prev => [{ ...formData, id: Date.now() }, ...prev])
        }
        
        setShowModal(false)
    }

    const handleDelete = (id) => {
        if (confirm('Bạn có chắc muốn xóa?')) {
            setRecords(prev => prev.filter(r => r.id !== id))
        }
    }

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Quản lý hồ sơ bệnh án</h1>
                    <p className="text-slate-500 mt-1">Tổng cộng: {records.length} hồ sơ</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                    <Plus size={20} />
                    Thêm hồ sơ
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên thú nuôi hoặc chủ nuôi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-shell"
                />
            </div>

            {/* Table */}
            <div className="table-shell">
                <table className="w-full">
                    <thead className="table-head">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thú nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ngày</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Bác sĩ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chẩn đoán</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRecords.map((record) => (
                            <tr key={record.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{record.petName}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{record.owner}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{record.date}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{record.doctor}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{record.diagnosis}</td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex gap-2">
                                        <button onClick={() => setSelectedRecord(record)} className="p-2 hover:bg-gray-100 rounded transition">
                                            <Eye size={16} className="text-blue-600" />
                                        </button>
                                        <button onClick={() => openEdit(record)} className="p-2 hover:bg-gray-100 rounded transition">
                                            <Edit3 size={16} className="text-blue-600" />
                                        </button>
                                        <button onClick={() => handleDelete(record.id)} className="p-2 hover:bg-gray-100 rounded transition">
                                            <Trash2 size={16} className="text-red-600" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredRecords.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        Không tìm thấy hồ sơ nào
                    </div>
                )}
            </div>

            {/* View Modal */}
            {selectedRecord && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">Chi tiết hồ sơ bệnh án</h2>
                        <div className="space-y-3 text-sm">
                            <p><strong>Thú nuôi:</strong> {selectedRecord.petName}</p>
                            <p><strong>Chủ nuôi:</strong> {selectedRecord.owner}</p>
                            <p><strong>Ngày:</strong> {selectedRecord.date}</p>
                            <p><strong>Bác sĩ:</strong> {selectedRecord.doctor}</p>
                            <p><strong>Chẩn đoán:</strong> {selectedRecord.diagnosis}</p>
                            <p><strong>Kế hoạch điều trị:</strong> {selectedRecord.treatmentPlan}</p>
                        </div>
                        <button onClick={() => setSelectedRecord(null)} className="w-full mt-4 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl">Đóng</button>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Sửa hồ sơ' : 'Thêm hồ sơ'}</h2>
                        <div className="space-y-3">
                            <input placeholder="Tên thú nuôi *" value={formData.petName} onChange={(e) => setFormData({...formData, petName: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input placeholder="Tên chủ nuôi *" value={formData.owner} onChange={(e) => setFormData({...formData, owner: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input placeholder="Bác sĩ *" value={formData.doctor} onChange={(e) => setFormData({...formData, doctor: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input placeholder="Chẩn đoán" value={formData.diagnosis} onChange={(e) => setFormData({...formData, diagnosis: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <textarea placeholder="Kế hoạch điều trị" value={formData.treatmentPlan} onChange={(e) => setFormData({...formData, treatmentPlan: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2 h-20 resize-none" />
                        </div>
                        <div className="mt-4 flex gap-2">
                            <button onClick={handleSave} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl">Lưu</button>
                            <button onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl">Hủy</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminMedicalRecords
