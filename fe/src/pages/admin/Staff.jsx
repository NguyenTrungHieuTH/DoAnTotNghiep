import React, { useState, useMemo } from 'react'
import { Search, Plus, Eye, Edit3, Trash2 } from 'lucide-react'

const AdminStaff = () => {
    const [staff, setStaff] = useState([
        {
            id: 1,
            name: 'Dr. Nguyễn Văn A',
            role: 'Bác sĩ',
            email: 'nguyenvana@clinic.com',
            phone: '0901234567',
            specialization: 'Phẫu thuật thú cưng',
            joinDate: '2024-01-15'
        },
        {
            id: 2,
            name: 'Dr. Trần Thị B',
            role: 'Bác sĩ',
            email: 'tranthib@clinic.com',
            phone: '0912345678',
            specialization: 'Nha khoa thú y',
            joinDate: '2024-03-20'
        },
        {
            id: 3,
            name: 'Lê Thị C',
            role: 'Lễ tân',
            email: 'lethic@clinic.com',
            phone: '0923456789',
            specialization: 'Quản lý lịch hẹn',
            joinDate: '2024-02-10'
        },
        {
            id: 4,
            name: 'Phạm Văn D',
            role: 'Nhân viên hỗ trợ',
            email: 'phamvand@clinic.com',
            phone: '0934567890',
            specialization: 'Chăm sóc bệnh nhân',
            joinDate: '2024-04-01'
        }
    ])
    
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedStaff, setSelectedStaff] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        role: 'Bác sĩ',
        email: '',
        phone: '',
        specialization: '',
        joinDate: ''
    })
    const [editingId, setEditingId] = useState(null)

    const filteredStaff = useMemo(() => {
        return staff.filter(s =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.email.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [staff, searchTerm])

    const openAdd = () => {
        setEditingId(null)
        setFormData({ name: '', role: 'Bác sĩ', email: '', phone: '', specialization: '', joinDate: '' })
        setShowModal(true)
    }

    const openEdit = (s) => {
        setEditingId(s.id)
        setFormData(s)
        setShowModal(true)
    }

    const handleSave = () => {
        if (!formData.name || !formData.email || !formData.phone || !formData.role) {
            alert('Vui lòng điền đầy đủ thông tin')
            return
        }

        if (editingId) {
            setStaff(prev => prev.map(s => s.id === editingId ? { ...s, ...formData } : s))
        } else {
            setStaff(prev => [{ ...formData, id: Date.now() }, ...prev])
        }
        
        setShowModal(false)
    }

    const handleDelete = (id) => {
        if (confirm('Bạn có chắc muốn xóa?')) {
            setStaff(prev => prev.filter(s => s.id !== id))
        }
    }

    const roleColors = {
        'Bác sĩ': 'bg-blue-100 text-blue-800',
        'Lễ tân': 'bg-green-100 text-green-800',
        'Nhân viên hỗ trợ': 'bg-purple-100 text-purple-800'
    }

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Quản lý nhân viên</h1>
                    <p className="text-slate-500 mt-1">Tổng cộng: {staff.length} nhân viên</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                    <Plus size={20} />
                    Thêm nhân viên
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên hoặc email..."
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
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chức vụ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Điện thoại</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chuyên môn</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStaff.map((s) => (
                            <tr key={s.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{s.name}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`badge ${roleColors[s.role] || 'bg-gray-100 text-gray-800'}`}>
                                        {s.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">{s.email}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{s.phone}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{s.specialization}</td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex gap-2">
                                        <button onClick={() => setSelectedStaff(s)} className="p-2 hover:bg-gray-100 rounded transition">
                                            <Eye size={16} className="text-blue-600" />
                                        </button>
                                        <button onClick={() => openEdit(s)} className="p-2 hover:bg-gray-100 rounded transition">
                                            <Edit3 size={16} className="text-blue-600" />
                                        </button>
                                        <button onClick={() => handleDelete(s.id)} className="p-2 hover:bg-gray-100 rounded transition">
                                            <Trash2 size={16} className="text-red-600" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredStaff.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        Không tìm thấy nhân viên nào
                    </div>
                )}
            </div>

            {/* View Modal */}
            {selectedStaff && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">Chi tiết nhân viên</h2>
                        <div className="space-y-3 text-sm">
                            <p><strong>Tên:</strong> {selectedStaff.name}</p>
                            <p><strong>Chức vụ:</strong> {selectedStaff.role}</p>
                            <p><strong>Email:</strong> {selectedStaff.email}</p>
                            <p><strong>Điện thoại:</strong> {selectedStaff.phone}</p>
                            <p><strong>Chuyên môn:</strong> {selectedStaff.specialization}</p>
                            <p><strong>Ngày vào làm:</strong> {selectedStaff.joinDate}</p>
                        </div>
                        <button onClick={() => setSelectedStaff(null)} className="w-full mt-4 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl">Đóng</button>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Sửa nhân viên' : 'Thêm nhân viên'}</h2>
                        <div className="space-y-3">
                            <input placeholder="Tên *" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2">
                                <option>Bác sĩ</option>
                                <option>Lễ tân</option>
                                <option>Nhân viên hỗ trợ</option>
                            </select>
                            <input placeholder="Email *" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input placeholder="Điện thoại *" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input placeholder="Chuyên môn" value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input type="date" value={formData.joinDate} onChange={(e) => setFormData({...formData, joinDate: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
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

export default AdminStaff
