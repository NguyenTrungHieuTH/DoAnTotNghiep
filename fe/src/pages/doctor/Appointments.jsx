import React, { useEffect, useState } from 'react'
import { Search, Edit, FileText } from 'lucide-react'
import { api } from '../../utils/apiClient'

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([])
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        const loadAppointments = async () => {
            const data = await api.get('/appointments')
            const mapped = (data || []).map((apt) => ({
                id: apt.id,
                petName: apt.petName || 'N/A',
                owner: apt.ownerName || 'N/A',
                date: apt.date,
                time: apt.time,
                reason: apt.reason || '',
                status: apt.status || 'scheduled'
            }))
            setAppointments(mapped)
        }
        loadAppointments()
    }, [])

    const filteredAppointments = appointments.filter(apt =>
        apt.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.owner.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Lịch hẹn của tôi</h1>
                <p className="text-gray-600 mt-1">Tổng cộng: {appointments.length} lịch hẹn</p>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm lịch hẹn..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thú nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ngày</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giờ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Lý do</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trạng thái</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAppointments.map((apt) => (
                            <tr key={apt.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{apt.petName}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.owner}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.date}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.time}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.reason}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${apt.status === 'in-progress'
                                            ? 'bg-yellow-100 text-yellow-800'
                                            : 'bg-blue-100 text-blue-800'
                                        }`}>
                                        {apt.status === 'in-progress' ? 'Đang tiến hành' : 'Đã lên lịch'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <button className="p-2 hover:bg-gray-100 rounded transition">
                                        <FileText size={16} className="text-blue-600" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default DoctorAppointments
