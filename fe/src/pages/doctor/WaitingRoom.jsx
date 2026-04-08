import React, { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../utils/apiClient'
import { useConsultation } from '../../context/ConsultationContext'

const DoctorWaitingRoom = () => {
    const navigate = useNavigate()
    const [queue, setQueue] = useState([])

    const loadQueue = async () => {
        try {
            const data = await api.get('/check-ins?status=checked-in')
            const mapped = (data || []).map((c) => {
                let details = {}
                if (c.detailsJson) {
                    try {
                        details = JSON.parse(c.detailsJson)
                    } catch (e) {
                        console.error('Failed to parse check-in detailsJson in WaitingRoom', e)
                    }
                }
                const number = details.orderNum || `A-${String(c.id).padStart(3, '0')}`
                return {
                    id: c.id,
                    number,
                    petName: details.pet || c.petName,
                    owner: details.owner || c.ownerName,
                    ownerId: c.ownerId,
                    petId: c.petId,
                    doctorName: c.doctorName,
                    status: c.status,
                    notes: details.notes || details.purpose || c.purpose || '',
                    purpose: details.purpose || c.purpose || ''
                }
            })
            setQueue(mapped)
        } catch (e) {
            console.error('Failed to load waiting room queue', e)
        }
    }

    useEffect(() => {
        loadQueue()
    }, [])

    const resetQueue = async () => {
        try {
            // Optional: mark all current check-ins as completed/cancelled; for now just reload
            await loadQueue()
        } catch (e) {
            console.error('Failed to reset queue', e)
        }
    }

    const { setConsultation } = useConsultation()

    const callNext = async () => {
        const next = queue[0]
        if (!next) {
            alert('Không còn bệnh nhân đang chờ')
            return
        }

        try {
            await api.put(`/check-ins/${next.id}`, { status: 'waiting' })

            // persist appointment into consultation context so it survives tab switches
            setConsultation && setConsultation({
                appointment: {
                    id: next.id,
                    petName: next.petName,
                    owner: next.owner,
                    petId: next.petId,
                    ownerId: next.ownerId,
                    doctorName: next.doctorName,
                    purpose: next.purpose,
                    status: 'in-progress'
                },
                form: null
            })

            navigate('/doctor/consultation', {
                state: {
                    appointment: {
                        id: next.id,
                        petName: next.petName,
                        owner: next.owner,
                        petId: next.petId,
                        ownerId: next.ownerId,
                        doctorName: next.doctorName,
                        purpose: next.purpose,
                        status: 'in-progress'
                    }
                }
            })

            await loadQueue()
        } catch (e) {
            console.error('Failed to call next patient', e)
        }
    }

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Phòng chờ khám</h1>
                    <p className="text-slate-500 mt-1">Số người đang chờ: {queue.length}</p>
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
                        {queue.map((item) => {
                            const statusLabel = 'Đang chờ'
                            const statusClass = 'bg-blue-100 text-blue-800'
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
