import React, { useState } from 'react'
import { Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const DoctorWaitingRoom = () => {
    const navigate = useNavigate()
    const [queue] = useState([
        {
            id: 101,
            number: 'A-001',
            petName: 'Mèo Miêu',
            owner: 'Nguyễn Văn A',
            status: 'waiting',
            notes: 'Khám tổng quát',
            purpose: 'khám-bệnh'
        },
        {
            id: 102,
            number: 'A-002',
            petName: 'Chó Vàng',
            owner: 'Trần Thị B',
            status: 'waiting',
            notes: 'Tiêm vắc xin 5 trong 1',
            purpose: 'chích-ngừa'
        },
        {
            id: 103,
            number: 'A-003',
            petName: 'Thỏ Bông',
            owner: 'Lê C',
            status: 'waiting',
            notes: 'Tắm và cắt tỉa lông',
            purpose: 'tắm-làm-đẹp'
        }
    ])

    // Đếm số ca đã được gọi (lưu trong localStorage để khi quay lại vẫn tiếp tục)
    const [calledCount, setCalledCount] = useState(() => {
        try {
            const saved = localStorage.getItem('doctorCalledCount')
            const n = parseInt(saved || '0', 10)
            return Number.isNaN(n) ? 0 : n
        } catch (e) {
            return 0
        }
    })

    const resetQueue = () => {
        try {
            localStorage.removeItem('doctorCalledCount')
        } catch (e) {}
        setCalledCount(0)
    }

    const callNext = () => {
        const next = queue[calledCount]
        if (!next) {
            alert('Không còn bệnh nhân đang chờ')
            return
        }

        // Cập nhật số ca đã gọi (lưu để lần sau quay lại tiếp tục)
        setCalledCount(prev => {
            const updated = prev + 1
            try {
                localStorage.setItem('doctorCalledCount', String(updated))
            } catch (e) {}
            return updated
        })

        // Điều hướng sang màn hình khám với thông tin lịch hẹn
        navigate('/doctor/consultation', { state: { appointment: { ...next, status: 'in-progress' } } })
    }

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Phòng chờ khám</h1>
                    <p className="text-slate-500 mt-1">Số người đang chờ: {Math.max(queue.length - calledCount, 0)}</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={resetQueue}
                        className="px-3 py-2 text-sm rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100"
                    >
                        Làm mới hàng chờ
                    </button>
                    <button onClick={callNext} className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                        <Users size={16} className="mr-2"/> Gọi người tiếp theo
                    </button>
                </div>
            </div>

            <div className="table-shell">
                <table className="w-full">
                    <thead className="table-head">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Số</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thú nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trạng thái</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ghi chú</th>
                        </tr>
                    </thead>
                    <tbody>
                        {queue.map((item, index) => {
                            const isCalled = index < calledCount
                            const statusLabel = isCalled ? 'Đã gọi' : 'Đang chờ'
                            const statusClass = isCalled ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                            return (
                                <tr key={item.id} className="table-row">
                                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">{item.number}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{item.petName}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{item.owner}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`badge ${statusClass}`}>
                                            {statusLabel}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{item.notes}</td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default DoctorWaitingRoom
