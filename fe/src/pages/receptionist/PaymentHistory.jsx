import React, { useState, useEffect } from 'react'
import { Search, Eye } from 'lucide-react'
import { api } from '../../utils/apiClient'

const ReceptionistPaymentHistory = () => {
    const [payments, setPayments] = useState([])
    const [pendingPayments, setPendingPayments] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [viewPayment, setViewPayment] = useState(null)
    const [activeTab, setActiveTab] = useState('paid') // 'paid' | 'unpaid'

    useEffect(() => {
        const loadPayments = async () => {
            const data = await api.get('/payments')
            const mapped = (data || []).map((p) => {
                const when = p.paidAt || p.createdAt
                const dateObj = when ? new Date(when) : null
                return {
                    id: p.id,
                    pet: p.petName || 'N/A',
                    owner: p.ownerName || 'N/A',
                    amount: p.amount,
                    date: dateObj ? dateObj.toLocaleDateString('vi-VN') : '',
                    time: dateObj ? dateObj.toLocaleTimeString('vi-VN') : '',
                    doctor: p.doctor || 'N/A',
                    reason: p.description || ''
                }
            })
            setPayments(mapped)

            try {
                const checkIns = await api.get('/check-ins?status=completed')
                const unpaid = (checkIns || []).map((c) => {
                    let details = {}
                    if (c.detailsJson) {
                        try {
                            details = JSON.parse(c.detailsJson)
                        } catch (e) {
                            console.error('Failed to parse check-in detailsJson in PaymentHistory', e)
                        }
                    }
                    return {
                        id: c.id,
                        pet: details.pet || c.petName,
                        owner: details.owner || c.ownerName,
                        time: details.time || c.time || '',
                        status: c.status
                    }
                })
                setPendingPayments(unpaid)
            } catch (e) {
                console.error('Failed to load pending check-ins for payments', e)
            }
        }
        loadPayments()
    }, [])

    const filteredPayments = payments.filter(p =>
        p.pet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.owner.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const filteredPending = pendingPayments.filter(p =>
        (p.pet || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.owner || '').toLowerCase().includes(searchTerm.toLowerCase())
    )

    const displayData = activeTab === 'paid' ? filteredPayments : filteredPending

    const formatAmount = (amount) => amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Lịch sử thanh toán</h1>
                <p className="text-slate-500 mt-1">
                    {activeTab === 'paid' 
                        ? `Đã thanh toán: ${payments.length} giao dịch` 
                        : `Chưa thanh toán: ${pendingPayments.length} giao dịch`}
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-slate-200">
                <button
                    onClick={() => { setActiveTab('paid'); setSearchTerm('') }}
                    className={`pb-3 px-4 font-medium transition ${
                        activeTab === 'paid'
                            ? 'text-blue-700 border-b-2 border-blue-700'
                            : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                    Đã thanh toán ({payments.length})
                </button>
                <button
                    onClick={() => { setActiveTab('unpaid'); setSearchTerm('') }}
                    className={`pb-3 px-4 font-medium transition ${
                        activeTab === 'unpaid'
                            ? 'text-blue-700 border-b-2 border-blue-700'
                            : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                    Chưa thanh toán ({pendingPayments.length})
                </button>
            </div>

            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên chủ nuôi hoặc thú nuôi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-shell"
                />
            </div>

            {displayData.length > 0 ? (
                <div className="table-shell">
                    <table className="w-full">
                        <thead className="table-head">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ nuôi</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thú nuôi</th>
                                {activeTab === 'paid' && <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Số tiền</th>}
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ngày</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giờ</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayData.map(payment => (
                                <tr key={payment.id} className="table-row">
                                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">{payment.owner}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{payment.pet}</td>
                                    {activeTab === 'paid' && <td className="px-6 py-4 text-sm text-green-600 font-semibold">{formatAmount(payment.amount)}</td>}
                                    <td className="px-6 py-4 text-sm text-gray-600">{payment.date || payment.time?.split(' ')[0] || 'N/A'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{payment.time}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <button onClick={() => setViewPayment(payment)} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-sm flex items-center gap-1 hover:bg-slate-50"><Eye size={14} /> Xem</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="bg-white/70 border border-slate-200/70 rounded-2xl p-8 text-center">
                    <p className="text-slate-500">
                        {activeTab === 'paid' ? 'Chưa có giao dịch thanh toán nào' : 'Không có giao dịch chưa thanh toán'}
                    </p>
                </div>
            )}

            {viewPayment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setViewPayment(null)}></div>
                    <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">{activeTab === 'paid' ? 'Chi tiết thanh toán' : 'Chi tiết khám'}</h2>
                            <button type="button" onClick={() => setViewPayment(null)} className="p-1 hover:bg-slate-100 rounded-lg">✕</button>
                        </div>
                        <div className="space-y-3 text-sm">
                            {viewPayment.orderNum && (
                                <div className="border-b pb-2">
                                    <div className="text-gray-600">Số thứ tự</div>
                                    <div className="font-semibold text-gray-900">{viewPayment.orderNum}</div>
                                </div>
                            )}
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Chủ nuôi</div>
                                <div className="font-semibold text-gray-900">{viewPayment.owner}</div>
                            </div>
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Thú nuôi</div>
                                <div className="font-semibold text-gray-900">{viewPayment.pet}</div>
                            </div>
                            {viewPayment.doctor && (
                                <div className="border-b pb-2">
                                    <div className="text-gray-600">Bác sĩ</div>
                                    <div className="font-semibold text-gray-900">{viewPayment.doctor}</div>
                                </div>
                            )}
                            {viewPayment.reason && (
                                <div className="border-b pb-2">
                                    <div className="text-gray-600">Lý do khám</div>
                                    <div className="font-semibold text-gray-900">{viewPayment.reason}</div>
                                </div>
                            )}
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Ngày</div>
                                <div className="font-semibold text-gray-900">{viewPayment.date}</div>
                            </div>
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Giờ</div>
                                <div className="font-semibold text-gray-900">{viewPayment.time}</div>
                            </div>
                            {activeTab === 'paid' && viewPayment.amount && (
                                <div className="bg-green-50 border border-green-200 rounded p-3">
                                    <div className="text-green-700">
                                        <div className="text-xs">Số tiền thanh toán</div>
                                        <div className="text-2xl font-bold">{formatAmount(viewPayment.amount)}</div>
                                    </div>
                                </div>
                            )}
                            {activeTab === 'unpaid' && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                                    <div className="text-yellow-700">
                                        <div className="text-xs font-medium">Trạng thái</div>
                                        <div className="text-lg font-bold">Chưa thanh toán</div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button onClick={() => setViewPayment(null)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200">Đóng</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ReceptionistPaymentHistory
