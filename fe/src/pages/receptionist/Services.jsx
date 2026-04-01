import React, { useState } from 'react'
import { Search, Plus, Edit3, Trash2, Eye } from 'lucide-react'

const ReceptionistServices = () => {
    const [services, setServices] = useState([
        { id: 1, name: 'Khám tổng quát', price: 200000, duration: 30, animals: ['Chó', 'Mèo'], description: 'Kiểm tra sức khỏe tổng quát, do nhiệt độ, nhịp tim, nghe phổi' },
        { id: 2, name: 'Tiêm phòng đại', price: 150000, duration: 15, animals: ['Chó', 'Mèo'], description: 'Tiêm phòng bệnh dại cho chó mèo, có giấy chứng nhận' },
        { id: 3, name: 'Vệ sinh răng', price: 300000, duration: 45, animals: ['Chó', 'Mèo'], description: 'Vệ sinh, làm sạch răng và kiểm tra sức khỏe miệng' },
        { id: 4, name: 'Phẫu thuật triệt sản', price: 1500000, duration: 60, animals: ['Chó', 'Mèo'], description: 'Phẫu thuật triệt sản cho chó mèo, an toàn và chuyên nghiệp' },
        { id: 5, name: 'Tiêm phòng dại', price: 180000, duration: 15, animals: ['Chó', 'Mèo'], description: 'Tiêm phòng dại, bảo vệ cho thú nuôi của bạn' },
        { id: 6, name: 'Xin chứng chỉ sức khỏe', price: 100000, duration: 20, animals: ['Chó', 'Mèo'], description: 'Cấp chứng chỉ sức khỏe cho thú nuôi' },
        { id: 7, name: 'Điều trị vôi chanh', price: 250000, duration: 30, animals: ['Chó', 'Mèo'], description: 'Điều trị vôi chanh trên da thú nuôi' },
        { id: 8, name: 'Điều trị vảy phấn', price: 200000, duration: 25, animals: ['Chó', 'Mèo'], description: 'Điều trị viêm da do vảy phấn Malassezia' },
        { id: 9, name: 'Cắt móng', price: 50000, duration: 10, animals: ['Chó', 'Mèo'], description: 'Cắt móng an toàn và chuyên nghiệp' },
        { id: 10, name: 'Tắm gội', price: 150000, duration: 45, animals: ['Chó', 'Mèo'], description: 'Tắm gội sạch sẽ với các sản phẩm chất lượng cao' },
        { id: 11, name: 'Cạo lông', price: 300000, duration: 60, animals: ['Chó', 'Mèo'], description: 'Cạo lông chuyên nghiệp, làm gọn gàng và thoải mái' },
        { id: 12, name: 'Điều trị bệnh ngoài da', price: 400000, duration: 40, animals: ['Chó', 'Mèo'], description: 'Điều trị các bệnh ngoài da phổ biến' }
    ])
    const [searchTerm, setSearchTerm] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [formId, setFormId] = useState(null)
    const [formName, setFormName] = useState('')
    const [formPrice, setFormPrice] = useState('')
    const [formDuration, setFormDuration] = useState('')
    const [formAnimals, setFormAnimals] = useState([])
    const [formDescription, setFormDescription] = useState('')

    const [showViewModal, setShowViewModal] = useState(false)
    const [viewService, setViewService] = useState(null)

    const openCreateModal = () => {
        setFormId(null)
        setFormName('')
        setFormPrice('')
        setFormDuration('')
        setFormAnimals([])
        setFormDescription('')
        setShowModal(true)
    }

    const openEditModal = (service) => {
        setFormId(service.id)
        setFormName(service.name)
        setFormPrice(service.price)
        setFormDuration(service.duration)
        setFormAnimals(service.animals)
        setFormDescription(service.description)
        setShowModal(true)
    }

    const closeModal = () => setShowModal(false)

    const handleSave = (e) => {
        e.preventDefault()
        if (!formName.trim() || !formPrice || !formDuration || formAnimals.length === 0) return

        if (formId) {
            setServices(prev => prev.map(s => s.id === formId ? { ...s, name: formName.trim(), price: parseInt(formPrice), duration: parseInt(formDuration), animals: formAnimals, description: formDescription.trim() } : s))
        } else {
            const newService = { id: Date.now(), name: formName.trim(), price: parseInt(formPrice), duration: parseInt(formDuration), animals: formAnimals, description: formDescription.trim() }
            setServices(prev => [newService, ...prev])
        }
        closeModal()
    }

    const handleDelete = (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa dịch vụ này?')) return
        setServices(prev => prev.filter(s => s.id !== id))
    }

    const openViewModal = (service) => {
        setViewService(service)
        setShowViewModal(true)
    }

    const closeViewModal = () => setShowViewModal(false)

    const handleAnimalToggle = (animal) => {
        setFormAnimals(prev => prev.includes(animal) ? prev.filter(a => a !== animal) : [...prev, animal])
    }

    const filteredServices = services.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))

    const formatPrice = (price) => price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý dịch vụ</h1>
                    <p className="text-gray-600 mt-1">Tổng cộng: {services.length} dịch vụ</p>
                </div>
                <div>
                    <button onClick={openCreateModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                        <Plus size={16} />
                        Thêm dịch vụ
                    </button>
                </div>
            </div>

            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Tìm dịch vụ..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg" />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên dịch vụ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giá</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thời gian</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Dành cho</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredServices.map(service => (
                            <tr key={service.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{service.name}</td>
                                <td className="px-6 py-4 text-sm text-blue-600 font-semibold">{formatPrice(service.price)}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{service.duration} phút</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{service.animals.join(', ')}</td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => openViewModal(service)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1"><Eye size={14} /> Xem</button>
                                        <button onClick={() => openEditModal(service)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1"><Edit3 size={14} /> Sửa</button>
                                        <button onClick={() => handleDelete(service.id)} className="px-2 py-1 bg-red-50 border rounded text-sm text-red-700 flex items-center gap-1"><Trash2 size={14} /> Xóa</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closeModal}></div>
                    <form onSubmit={handleSave} className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">{formId ? 'Sửa dịch vụ' : 'Thêm dịch vụ'}</h2>
                            <button type="button" onClick={closeModal} className="p-1 hover:bg-gray-100 rounded">✕</button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Tên dịch vụ</label>
                                <input value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm text-gray-700 mb-1">Giá (VND)</label>
                                    <input type="number" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-700 mb-1">Thời gian (phút)</label>
                                    <input type="number" value={formDuration} onChange={(e) => setFormDuration(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-2">Dành cho</label>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2">
                                        <input type="checkbox" checked={formAnimals.includes('Chó')} onChange={() => handleAnimalToggle('Chó')} />
                                        <span>Chó</span>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input type="checkbox" checked={formAnimals.includes('Mèo')} onChange={() => handleAnimalToggle('Mèo')} />
                                        <span>Mèo</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Mô tả</label>
                                <textarea value={formDescription} onChange={(e) => setFormDescription(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" rows={3} />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={closeModal} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
                            <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Lưu</button>
                        </div>
                    </form>
                </div>
            )}

            {showViewModal && viewService && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closeViewModal}></div>
                    <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">{viewService.name}</h2>
                            <button type="button" onClick={closeViewModal} className="p-1 hover:bg-gray-100 rounded">✕</button>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div className="bg-blue-50 border border-blue-200 rounded p-3">
                                <div className="text-gray-600 mb-1">Giá</div>
                                <div className="text-2xl font-bold text-blue-600">{formatPrice(viewService.price)}</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Thời gian</div>
                                <div className="font-semibold text-gray-900">{viewService.duration} phút</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Dành cho</div>
                                <div className="font-semibold text-gray-900">{viewService.animals.join(', ')}</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Mô tả</div>
                                <div className="text-gray-700">{viewService.description}</div>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button onClick={closeViewModal} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Đóng</button>
                            <button onClick={() => { closeViewModal(); openEditModal(viewService) }} className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Sửa</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ReceptionistServices
