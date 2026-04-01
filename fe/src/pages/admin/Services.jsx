import React, { useState, useMemo } from 'react'
import { Search, Plus, Eye, Edit3, Trash2 } from 'lucide-react'

const AdminServices = () => {
    const [services, setServices] = useState([
        {
            id: 1,
            name: 'Khám tổng quát',
            category: 'Khám',
            price: 300000,
            duration: 30,
            description: 'Khám sức khỏe tổng quát cho thú cưng'
        },
        {
            id: 2,
            name: 'Tiêm phòng ngừa',
            category: 'Tiêm chủng',
            price: 250000,
            duration: 20,
            description: 'Tiêm phòng bệnh cho thú cưng'
        },
        {
            id: 3,
            name: 'Điều trị nha khoa',
            category: 'Nha khoa',
            price: 500000,
            duration: 60,
            description: 'Điều trị và vệ sinh bệnh lý nha khoa'
        },
        {
            id: 4,
            name: 'Cắt móng và tắm rửa',
            category: 'Chăm sóc',
            price: 150000,
            duration: 45,
            description: 'Dịch vụ cắt móng, tắm rửa và chăm sóc lông'
        },
        {
            id: 5,
            name: 'Phẫu thuật triệt sản',
            category: 'Phẫu thuật',
            price: 1000000,
            duration: 120,
            description: 'Phẫu thuật triệt sản để kiểm soát quần thể'
        }
    ])
    
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedService, setSelectedService] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        category: 'Khám',
        price: '',
        duration: '',
        description: ''
    })
    const [editingId, setEditingId] = useState(null)

    const filteredServices = useMemo(() => {
        return services.filter(s =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.category.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [services, searchTerm])

    const openAdd = () => {
        setEditingId(null)
        setFormData({ name: '', category: 'Khám', price: '', duration: '', description: '' })
        setShowModal(true)
    }

    const openEdit = (s) => {
        setEditingId(s.id)
        setFormData(s)
        setShowModal(true)
    }

    const handleSave = () => {
        if (!formData.name || !formData.price || !formData.duration) {
            alert('Vui lòng điền đầy đủ thông tin bắt buộc')
            return
        }

        const dataToSave = {
            ...formData,
            price: parseInt(formData.price),
            duration: parseInt(formData.duration)
        }

        if (editingId) {
            setServices(prev => prev.map(s => s.id === editingId ? { ...s, ...dataToSave } : s))
        } else {
            setServices(prev => [{ ...dataToSave, id: Date.now() }, ...prev])
        }
        
        setShowModal(false)
    }

    const handleDelete = (id) => {
        if (confirm('Bạn có chắc muốn xóa?')) {
            setServices(prev => prev.filter(s => s.id !== id))
        }
    }

    const categoryColors = {
        'Khám': 'bg-blue-100 text-blue-800',
        'Tiêm chủng': 'bg-green-100 text-green-800',
        'Nha khoa': 'bg-red-100 text-red-800',
        'Chăm sóc': 'bg-yellow-100 text-yellow-800',
        'Phẫu thuật': 'bg-purple-100 text-purple-800'
    }

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
    }

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Quản lý dịch vụ</h1>
                    <p className="text-slate-500 mt-1">Tổng cộng: {services.length} dịch vụ</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                    <Plus size={20} />
                    Thêm dịch vụ
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên hoặc loại dịch vụ..."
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
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên dịch vụ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Loại</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giá</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thời gian (phút)</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Mô tả</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredServices.map((s) => (
                            <tr key={s.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{s.name}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`badge ${categoryColors[s.category] || 'bg-gray-100 text-gray-800'}`}>
                                        {s.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatPrice(s.price)}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{s.duration}</td>
                                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{s.description}</td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex gap-2">
                                        <button onClick={() => setSelectedService(s)} className="p-2 hover:bg-gray-100 rounded transition">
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
                {filteredServices.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        Không tìm thấy dịch vụ nào
                    </div>
                )}
            </div>

            {/* View Modal */}
            {selectedService && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">Chi tiết dịch vụ</h2>
                        <div className="space-y-3 text-sm">
                            <p><strong>Tên dịch vụ:</strong> {selectedService.name}</p>
                            <p><strong>Loại:</strong> {selectedService.category}</p>
                            <p><strong>Giá:</strong> {formatPrice(selectedService.price)}</p>
                            <p><strong>Thời gian:</strong> {selectedService.duration} phút</p>
                            <p><strong>Mô tả:</strong> {selectedService.description}</p>
                        </div>
                        <button onClick={() => setSelectedService(null)} className="w-full mt-4 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl">Đóng</button>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Sửa dịch vụ' : 'Thêm dịch vụ'}</h2>
                        <div className="space-y-3">
                            <input placeholder="Tên dịch vụ *" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2">
                                <option>Khám</option>
                                <option>Tiêm chủng</option>
                                <option>Nha khoa</option>
                                <option>Chăm sóc</option>
                                <option>Phẫu thuật</option>
                            </select>
                            <input type="number" placeholder="Giá (VND) *" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <input type="number" placeholder="Thời gian (phút) *" value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            <textarea placeholder="Mô tả" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full border border-slate-300 rounded-xl px-3 py-2 min-h-[100px]" />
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

export default AdminServices
