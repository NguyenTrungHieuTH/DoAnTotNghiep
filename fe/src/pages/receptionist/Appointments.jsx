import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Edit3, Trash2, Eye } from 'lucide-react'

const ReceptionistAppointments = () => {
    const [appointments, setAppointments] = useState([
        { id: 1, pet: 'Mèo Miêu', owner: 'Nguyễn Văn A', date: '2026-03-10', time: '09:00', status: 'scheduled' },
        { id: 2, pet: 'Chó Vàng', owner: 'Trần Thị B', date: '2026-03-10', time: '10:30', status: 'completed' }
    ])
    const [searchTerm, setSearchTerm] = useState('')
    const navigate = useNavigate()
    
    // Modal / form state
    const [showModal, setShowModal] = useState(false)
    const [formId, setFormId] = useState(null)
    const [formPet, setFormPet] = useState('')
    const [formOwner, setFormOwner] = useState('')
    const [formDate, setFormDate] = useState('')
    const [formTime, setFormTime] = useState('')
    const [formStatus, setFormStatus] = useState('scheduled')

    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('receptionistAppointments') || '[]')
            if (Array.isArray(stored) && stored.length > 0) {
                setAppointments(stored)
                return
            }

            const customerAppointments = JSON.parse(localStorage.getItem('customerAppointments') || '[]')
            if (Array.isArray(customerAppointments) && customerAppointments.length > 0) {
                const mapped = customerAppointments.map(a => ({
                    id: a.id,
                    pet: a.petName || 'Không rõ',
                    owner: a.owner || 'Khách hàng',
                    date: a.date,
                    time: a.time,
                    status: a.status || 'scheduled'
                }))

                const merged = [...mapped, ...appointments].filter((item, index, arr) =>
                    arr.findIndex(i => i.id === item.id) === index
                )
                setAppointments(merged)
                localStorage.setItem('receptionistAppointments', JSON.stringify(merged))
            } else {
                localStorage.setItem('receptionistAppointments', JSON.stringify(appointments))
            }
        } catch (e) {
            console.error('Failed to load receptionist appointments', e)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem('receptionistAppointments', JSON.stringify(appointments))
        } catch (e) {
            console.error('Failed to save receptionist appointments', e)
        }
    }, [appointments])

    const openCreateModal = () => {
        setFormId(null)
        setFormPet('')
        setFormOwner('')
        setFormDate('')
        setFormTime('')
        setFormStatus('scheduled')
        setShowModal(true)
    }

    const openEditModal = (apt) => {
        setFormId(apt.id)
        setFormPet(apt.pet)
        setFormOwner(apt.owner)
        setFormDate(apt.date)
        setFormTime(apt.time)
        setFormStatus(apt.status)
        setShowModal(true)
    }

    const closeModal = () => setShowModal(false)

    const handleSave = (e) => {
        e.preventDefault()
        if (!formPet.trim() || !formOwner.trim() || !formDate || !formTime) return

        if (formId) {
            // update
            setAppointments(prev => prev.map(a => a.id === formId ? { ...a, pet: formPet.trim(), owner: formOwner.trim(), date: formDate, time: formTime, status: formStatus } : a))
        } else {
            const newApt = { id: Date.now(), pet: formPet.trim(), owner: formOwner.trim(), date: formDate, time: formTime, status: formStatus }
            setAppointments(prev => [newApt, ...prev])
        }
        closeModal()
    }

    const handleDelete = (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa lịch hẹn này?')) return
        setAppointments(prev => prev.filter(a => a.id !== id))
    }

    // View details
    const [showViewModal, setShowViewModal] = useState(false)
    const [viewApt, setViewApt] = useState(null)

    const openViewModal = (apt) => {
        setViewApt(apt)
        setShowViewModal(true)
    }

    const closeViewModal = () => setShowViewModal(false)

    const filteredAppointments = appointments.filter(apt =>
        apt.pet.toLowerCase().includes(searchTerm.toLowerCase()) || apt.owner.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Quản lý lịch hẹn</h1>
                    <p className="text-slate-500 mt-1">Tổng cộng: {appointments.length} lịch hẹn</p>
                </div>
                <div>
                    <button onClick={openCreateModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                        <Plus size={16} />
                        Thêm lịch hẹn
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm lịch hẹn..."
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
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giờ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trạng thái</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAppointments.map((apt) => (
                            <tr key={apt.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{apt.pet}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.owner}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.date}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.time}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`badge ${apt.status === 'scheduled' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                        {apt.status === 'scheduled' ? 'Đã lên lịch' : 'Hoàn thành'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => { localStorage.setItem('appointmentTransfer', JSON.stringify(apt)); navigate('/receptionist/reception', { state: { fromAppointment: apt } }) }} className="px-2 py-1 bg-indigo-100 text-indigo-700 border rounded text-sm flex items-center gap-1 hover:bg-indigo-200">
                                            Check‑in
                                        </button>
                                        <button onClick={() => openViewModal(apt)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1">
                                            <Eye size={14} /> Xem
                                        </button>
                                        <button onClick={() => openEditModal(apt)} className="px-2 py-1 bg-white border rounded text-sm flex items-center gap-1">
                                            <Edit3 size={14} /> Sửa
                                        </button>
                                        <button onClick={() => handleDelete(apt.id)} className="px-2 py-1 bg-red-50 border rounded text-sm text-red-700 flex items-center gap-1">
                                            <Trash2 size={14} /> Xóa
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* View Modal */}
            {showViewModal && viewApt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closeViewModal}></div>
                    <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Chi tiết lịch hẹn</h2>
                            <button type="button" onClick={closeViewModal} className="p-1 hover:bg-slate-100 rounded-lg">✕</button>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div>
                                <div className="text-gray-600">Thú nuôi</div>
                                <div className="font-semibold text-gray-900">{viewApt.pet}</div>
                            </div>
                            <div>
                                <div className="text-gray-600">Chủ nuôi</div>
                                <div className="font-semibold text-gray-900">{viewApt.owner}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <div className="text-gray-600">Ngày</div>
                                    <div className="font-semibold text-gray-900">{viewApt.date}</div>
                                </div>
                                <div>
                                    <div className="text-gray-600">Giờ</div>
                                    <div className="font-semibold text-gray-900">{viewApt.time}</div>
                                </div>
                            </div>
                            <div>
                                <div className="text-gray-600">Trạng thái</div>
                                <div className="font-semibold text-gray-900">{viewApt.status === 'scheduled' ? 'Đã lên lịch' : 'Hoàn thành'}</div>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button onClick={closeViewModal} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200">Đóng</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closeModal}></div>
                    <form onSubmit={handleSave} className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">{formId ? 'Sửa lịch hẹn' : 'Thêm lịch hẹn'}</h2>
                            <button type="button" onClick={closeModal} className="p-1 hover:bg-slate-100 rounded-lg">✕</button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Thú nuôi</label>
                                <input value={formPet} onChange={(e) => setFormPet(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Chủ nuôi</label>
                                <input value={formOwner} onChange={(e) => setFormOwner(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm text-gray-700 mb-1">Ngày</label>
                                    <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-700 mb-1">Giờ</label>
                                    <input type="time" value={formTime} onChange={(e) => setFormTime(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Trạng thái</label>
                                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2">
                                    <option value="scheduled">Đã lên lịch</option>
                                    <option value="completed">Hoàn thành</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200">Hủy</button>
                            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Lưu</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}

export default ReceptionistAppointments
