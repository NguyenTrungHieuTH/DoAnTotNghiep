import React, { useState } from 'react'
import { Search, CheckCircle, Clock } from 'lucide-react'

const AdminAppointments = () => {
    const [appointments, setAppointments] = useState([
        {
            id: 1,
            petName: 'Mèo Miêu',
            owner: 'Nguyễn Văn A',
            date: '2026-03-10',
            time: '09:00 AM',
            doctor: 'Dr. Nguyễn Văn A',
            reason: 'Kiểm tra sức khỏe định kỳ',
            status: 'scheduled'
        },
        {
            id: 2,
            petName: 'Chó Vàng',
            owner: 'Trần Thị B',
            date: '2026-03-10',
            time: '10:30 AM',
            doctor: 'Dr. Nguyễn Văn A',
            reason: 'Chữa bệnh nha',
            status: 'completed'
        },
        {
            id: 3,
            petName: 'Chó Đen',
            owner: 'Lê Văn C',
            date: '2026-03-11',
            time: '02:00 PM',
            doctor: 'Dr. Trần Thị B',
            reason: 'Tiêm phòng',
            status: 'scheduled'
        }
    ])
    const [searchTerm, setSearchTerm] = useState('')

    const filteredAppointments = appointments.filter(apt =>
        apt.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.owner.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getStatusColor = (status) => {
        return status === 'completed'
            ? 'bg-green-100 text-green-800'
            : 'bg-blue-100 text-blue-800'
    }

    const getStatusIcon = (status) => {
        return status === 'completed'
            ? <CheckCircle size={16} />
            : <Clock size={16} />
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Quản lý lịch hẹn</h1>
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

            {/* Table */}
            <div className="table-shell">
                <table className="w-full">
                    <thead className="table-head">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thú nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ngày</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giờ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Bác sĩ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Lý do</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAppointments.map((apt) => (
                            <tr key={apt.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{apt.petName}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.owner}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.date}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.time}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.doctor}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{apt.reason}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`badge w-fit ${getStatusColor(apt.status)}`}>
                                        {getStatusIcon(apt.status)}
                                        {apt.status === 'completed' ? 'Hoàn thành' : 'Đã lên lịch'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredAppointments.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        Không tìm thấy lịch hẹn nào
                    </div>
                )}
            </div>
        </div>
    )
}

export default AdminAppointments
