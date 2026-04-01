import React, { useEffect, useState } from 'react'
import { Search, X, Clock, MapPin } from 'lucide-react'

const CustomerAppointments = () => {
    const [appointments, setAppointments] = useState([
        { id: 1, petName: 'Mèo Miêu', date: '2026-03-12', time: '02:00 PM', reason: 'Tiêm phòng', status: 'scheduled', doctor: 'Dr. Nguyễn Văn A', location: 'Phòng khám 1' },
        { id: 2, petName: 'Chó Vàng', date: '2026-03-15', time: '10:00 AM', reason: 'Kiểm tra sức khỏe', status: 'scheduled', doctor: 'Dr. Trần Thị B', location: 'Phòng khám 2' }
    ])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedAppointment, setSelectedAppointment] = useState(null)

    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('customerAppointments') || '[]')
            if (Array.isArray(stored) && stored.length > 0) {
                setAppointments(stored)
            } else {
                localStorage.setItem('customerAppointments', JSON.stringify(appointments))
            }
        } catch (e) {
            console.error('Failed to load customer appointments', e)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem('customerAppointments', JSON.stringify(appointments))
        } catch (e) {
            console.error('Failed to save customer appointments', e)
        }
    }, [appointments])

    const filtered = appointments.filter(apt =>
        apt.petName.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Lịch hẹn của tôi</h1>
                <p className="text-slate-500 mt-1">Tổng cộng: {appointments.length} lịch hẹn</p>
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

            {/* Cards */}
            <div className="grid grid-cols-1 gap-4">
                {filtered.map((apt) => (
                    <button
                        key={apt.id}
                        onClick={() => setSelectedAppointment(apt)}
                        className="panel p-6 hover:shadow-md transition text-left"
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{apt.petName}</h3>
                                <p className="text-sm text-gray-600 mt-1">Lý do: {apt.reason}</p>
                                <div className="flex gap-6 mt-3 text-sm">
                                    <span className="text-gray-600">📅 {apt.date}</span>
                                    <span className="text-gray-600">🕒 {apt.time}</span>
                                </div>
                            </div>
                            <span className="badge bg-blue-100 text-blue-800">Đã lên lịch</span>
                        </div>
                    </button>
                ))}
            </div>

            {/* Appointment Detail Modal */}
            {selectedAppointment && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-lg max-w-md w-full mx-4">
                        <div className="border-b border-slate-200 p-6 flex justify-between items-center">
                            <h2 className="text-2xl font-semibold text-slate-900">Chi tiết lịch hẹn</h2>
                            <button 
                                onClick={() => setSelectedAppointment(null)}
                                className="text-slate-500 hover:text-slate-700"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Pet Name */}
                            <div>
                                <p className="text-sm text-gray-600">Thú nuôi</p>
                                <p className="text-xl font-semibold text-gray-900">{selectedAppointment.petName}</p>
                            </div>

                            {/* Reason */}
                            <div>
                                <p className="text-sm text-gray-600">Lý do khám</p>
                                <p className="text-lg text-gray-900">{selectedAppointment.reason}</p>
                            </div>

                            {/* Date & Time */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-600">Ngày</p>
                                    <p className="flex items-center gap-2 text-gray-900">
                                        📅 <strong>{selectedAppointment.date}</strong>
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Giờ</p>
                                    <p className="flex items-center gap-2 text-gray-900">
                                        🕒 <strong>{selectedAppointment.time}</strong>
                                    </p>
                                </div>
                            </div>

                            {/* Doctor */}
                            <div>
                                <p className="text-sm text-gray-600">Bác sĩ</p>
                                <p className="text-gray-900">{selectedAppointment.doctor}</p>
                            </div>

                            {/* Location */}
                            <div>
                                <p className="text-sm text-gray-600">Địa điểm</p>
                                <p className="flex items-center gap-2 text-gray-900">
                                    <MapPin size={16} /> {selectedAppointment.location}
                                </p>
                            </div>

                            {/* Status */}
                            <div>
                                <p className="text-sm text-gray-600">Trạng thái</p>
                                <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                    Đã lên lịch
                                </span>
                            </div>

                            {/* Close Button */}
                            <button 
                                onClick={() => setSelectedAppointment(null)}
                                className="w-full mt-6 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 rounded-xl transition font-medium"
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomerAppointments
