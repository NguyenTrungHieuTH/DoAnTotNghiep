import React, { useEffect, useState } from 'react'
import { Search, Calendar, X } from 'lucide-react'
import { api } from '../../utils/apiClient'
import { useAuth } from '../../context/AuthContext'

const CustomerServices = () => {
    const { user } = useAuth()
    const [services, setServices] = useState([])
    const [pets, setPets] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedService, setSelectedService] = useState(null)
    const [bookingData, setBookingData] = useState({
        petId: '',
        date: '',
        time: '',
        notes: ''
    })
    const [bookingSuccess, setBookingSuccess] = useState(false)

    useEffect(() => {
        const loadData = async () => {
            try {
                const svc = await api.get('/services')
                const mappedServices = (svc || []).map(s => ({
                    id: s.id,
                    name: s.name,
                    price: s.price != null ? s.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) : '—',
                    duration: s.duration ? `${s.duration} phút` : '—'
                }))
                setServices(mappedServices)
            } catch (e) {
                console.error('Failed to load services for customer', e)
            }

            if (!user) return
            try {
                const petsData = await api.get('/pets')
                const owned = (petsData || []).filter(p => p.ownerName === user.name)
                setPets(owned.map(p => ({ id: p.id, name: p.name })))
            } catch (e) {
                console.error('Failed to load customer pets for booking', e)
            }
        }

        loadData()
    }, [user])

    const filtered = services.filter(svc =>
        svc.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleBooking = (service) => {
        setSelectedService(service)
        setBookingData({ petId: '', date: '', time: '', notes: '' })
        setBookingSuccess(false)
    }

    const handleSubmitBooking = async () => {
        if (!bookingData.petId || !bookingData.date || !bookingData.time) {
            alert('Vui lòng điền đầy đủ thông tin')
            return
        }

        // Get selected pet name
        const selectedPet = pets.find(p => p.id === parseInt(bookingData.petId))
        const payload = {
            petId: selectedPet ? selectedPet.id : null,
            petName: selectedPet?.name || 'Không rõ',
            ownerName: user?.name || 'Khách hàng',
            date: bookingData.date,
            time: bookingData.time,
            reason: selectedService.name,
            status: 'scheduled'
        }

        try {
            await api.post('/appointments', payload)
            setBookingSuccess(true)
            setTimeout(() => {
                setSelectedService(null)
                setBookingSuccess(false)
            }, 2000)
        } catch (e) {
            console.error('Failed to create appointment', e)
            alert('Không thể đặt lịch, vui lòng thử lại.')
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dịch vụ</h1>
                <p className="text-slate-500 mt-1">Danh sách dịch vụ có sẵn</p>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm dịch vụ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-shell"
                />
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((svc) => (
                    <div key={svc.id} className="panel p-6 hover:shadow-md transition">
                        <h3 className="text-lg font-bold text-gray-900">{svc.name}</h3>
                        <p className="text-2xl font-bold text-blue-700 mt-2">{svc.price}</p>
                        <p className="text-sm text-slate-500 mt-1">⏱️ {svc.duration}</p>
                        <button 
                            onClick={() => handleBooking(svc)}
                            className="w-full mt-4 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl transition"
                        >
                            <Calendar size={18} />
                            Đặt lịch hẹn
                        </button>
                    </div>
                ))}
            </div>

            {/* Booking Modal */}
            {selectedService && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-lg max-w-md w-full mx-4">
                        <div className="border-b border-slate-200 p-6 flex justify-between items-center">
                            <h2 className="text-2xl font-semibold text-slate-900">Đặt lịch hẹn</h2>
                            <button 
                                onClick={() => setSelectedService(null)}
                                className="text-slate-500 hover:text-slate-700"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {bookingSuccess ? (
                                <div className="py-8 text-center">
                                    <div className="text-5xl mb-3">✓</div>
                                    <p className="text-lg font-semibold text-green-600">Đặt lịch thành công!</p>
                                    <p className="text-sm text-gray-600 mt-2">Lịch hẹn của bạn đã được xác nhận</p>
                                </div>
                            ) : (
                                <>
                                    {/* Service Info */}
                                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                        <p className="text-sm text-gray-600">Dịch vụ</p>
                                        <p className="font-semibold text-gray-900">{selectedService.name}</p>
                                        <p className="text-sm text-blue-600 mt-1">{selectedService.price} • {selectedService.duration}</p>
                                    </div>

                                    {/* Pet Selection */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Chọn thú nuôi *</label>
                                        <select
                                            value={bookingData.petId}
                                            onChange={(e) => setBookingData({ ...bookingData, petId: e.target.value })}
                                            className="w-full p-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-500"
                                        >
                                            <option value="">-- Chọn thú nuôi --</option>
                                            {pets.map(pet => (
                                                <option key={pet.id} value={pet.id}>{pet.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Date */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ngày *</label>
                                        <input
                                            type="date"
                                            value={bookingData.date}
                                            onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                                            className="w-full p-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-500"
                                        />
                                    </div>

                                    {/* Time */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Giờ *</label>
                                        <input
                                            type="time"
                                            value={bookingData.time}
                                            onChange={(e) => setBookingData({ ...bookingData, time: e.target.value })}
                                            className="w-full p-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-500"
                                        />
                                    </div>

                                    {/* Notes */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú (tùy chọn)</label>
                                        <textarea
                                            value={bookingData.notes}
                                            onChange={(e) => setBookingData({ ...bookingData, notes: e.target.value })}
                                            placeholder="Nhập ghi chú hoặc yêu cầu đặc biệt..."
                                            className="w-full p-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-500 h-20 resize-none"
                                        />
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex gap-3 pt-4">
                                        <button
                                            onClick={handleSubmitBooking}
                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl transition font-medium"
                                        >
                                            Đặt lịch
                                        </button>
                                        <button
                                            onClick={() => setSelectedService(null)}
                                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 rounded-xl transition font-medium"
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomerServices
