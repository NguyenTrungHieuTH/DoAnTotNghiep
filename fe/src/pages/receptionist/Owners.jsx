import React, { useEffect, useState } from 'react'
import { Search, Plus, Edit3, Trash2, Eye } from 'lucide-react'
import { api } from '../../utils/apiClient'

const ReceptionistOwners = () => {
    const [owners, setOwners] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    useEffect(() => {
        const loadOwners = async () => {
            const data = await api.get('/owners')
            setOwners(data || [])
        }
        loadOwners()
    }, [])


    const [showModal, setShowModal] = useState(false)
    const [formId, setFormId] = useState(null)
    const [formName, setFormName] = useState('')
    const [formPhone, setFormPhone] = useState('')
    const [formEmail, setFormEmail] = useState('')
    const [formAddress, setFormAddress] = useState('')

    const [showViewModal, setShowViewModal] = useState(false)
    const [viewOwner, setViewOwner] = useState(null)

    const openCreateModal = () => {
        setFormId(null)
        setFormName('')
        setFormPhone('')
        setFormEmail('')
        setFormAddress('')
        setShowModal(true)
    }

    const openEditModal = (owner) => {
        setFormId(owner.id)
        setFormName(owner.name)
        setFormPhone(owner.phone)
        setFormEmail(owner.email)
        setFormAddress(owner.address)
        setShowModal(true)
    }

    const closeModal = () => setShowModal(false)

    const handleSave = async (e) => {
        e.preventDefault()
        if (!formName.trim() || !formPhone.trim()) return

        if (formId) {
            const updated = await api.put(`/owners/${formId}`, {
                name: formName.trim(),
                phone: formPhone.trim(),
                email: formEmail.trim(),
                address: formAddress.trim()
            })
            setOwners(prev => prev.map(o => o.id === formId ? updated : o))
        } else {
            const created = await api.post('/owners', {
                name: formName.trim(),
                phone: formPhone.trim(),
                email: formEmail.trim(),
                address: formAddress.trim()
            })
            setOwners(prev => [created, ...prev])
        }
        closeModal()
    }

    const handleDelete = async (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa chủ nuôi này?')) return
        await api.delete(`/owners/${id}`)
        setOwners(prev => prev.filter(o => o.id !== id))
    }

    const openViewModal = (owner) => {
        setViewOwner(owner)
        setShowViewModal(true)
    }

    const closeViewModal = () => setShowViewModal(false)

    const filteredOwners = owners.filter(o => o.name.toLowerCase().includes(searchTerm.toLowerCase()) || o.phone.includes(searchTerm))

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý chủ nuôi</h1>
                    <p className="text-gray-600 mt-1">Tổng cộng: {owners.length} chủ nuôi</p>
                </div>
                <div>
                    <button onClick={openCreateModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                        <Plus size={16} />
                        Thêm chủ nuôi
                    </button>
                </div>
            </div>

            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Tìm theo tên hoặc số điện thoại..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg" />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Điện thoại</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Địa chỉ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOwners.map(owner => (
                            <tr key={owner.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{owner.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.phone}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.email}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.address}</td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => openViewModal(owner)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1"><Eye size={14} /> Xem</button>
                                        <button onClick={() => openEditModal(owner)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1"><Edit3 size={14} /> Sửa</button>
                                        <button onClick={() => handleDelete(owner.id)} className="px-2 py-1 bg-red-50 border rounded text-sm text-red-700 flex items-center gap-1"><Trash2 size={14} /> Xóa</button>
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
                    <form onSubmit={handleSave} className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">{formId ? 'Sửa chủ nuôi' : 'Thêm chủ nuôi'}</h2>
                            <button type="button" onClick={closeModal} className="p-1 hover:bg-gray-100 rounded">✕</button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Tên</label>
                                <input value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Số điện thoại</label>
                                <input value={formPhone} onChange={(e) => setFormPhone(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Email</label>
                                <input value={formEmail} onChange={(e) => setFormEmail(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Địa chỉ</label>
                                <input value={formAddress} onChange={(e) => setFormAddress(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={closeModal} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
                            <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Lưu</button>
                        </div>
                    </form>
                </div>
            )}

            {showViewModal && viewOwner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closeViewModal}></div>
                    <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Chi tiết chủ nuôi</h2>
                            <button type="button" onClick={closeViewModal} className="p-1 hover:bg-gray-100 rounded">✕</button>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div>
                                <div className="text-gray-600">Tên</div>
                                <div className="font-semibold text-gray-900">{viewOwner.name}</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Số điện thoại</div>
                                <div className="font-semibold text-gray-900">{viewOwner.phone}</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Email</div>
                                <div className="font-semibold text-gray-900">{viewOwner.email}</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Địa chỉ</div>
                                <div className="font-semibold text-gray-900">{viewOwner.address}</div>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button onClick={closeViewModal} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Đóng</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ReceptionistOwners
