import React, { useState, useMemo } from 'react'
import { Search, Download, Filter, CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react'

const CustomerPaymentHistory = () => {
    const [paymentRecords, setPaymentRecords] = useState([
        {
            id: 'PAY001',
            date: '2026-02-15',
            petName: 'Mèo Miêu',
            service: 'Tiêm phòng',
            amount: 150000,
            status: 'completed',
            method: 'Thẻ tín dụng',
            description: 'Khám bệnh - Tiêm phòng định kỳ',
            transactionId: 'TXN2026021501'
        },
        {
            id: 'PAY002',
            date: '2026-01-28',
            petName: 'Chó Vàng',
            service: 'Kiểm tra sức khỏe',
            amount: 200000,
            status: 'completed',
            method: 'Ví điện tử',
            description: 'Kiểm tra sức khỏe định kỳ',
            transactionId: 'TXN2026012801'
        },
        {
            id: 'PAY003',
            date: '2026-01-15',
            petName: 'Mèo Miêu',
            service: 'Tắm groom',
            amount: 300000,
            status: 'completed',
            method: 'Tiền mặt',
            description: 'Dịch vụ tắm groom và cắt lông',
            transactionId: 'TXN2026011501'
        },
        {
            id: 'PAY004',
            date: '2026-02-28',
            petName: 'Chó Vàng',
            service: 'Cắt móng',
            amount: 100000,
            status: 'pending',
            method: 'Chuyển khoản',
            description: 'Dịch vụ cắt móng',
            transactionId: 'TXN2026022801'
        },
        {
            id: 'PAY005',
            date: '2025-12-10',
            petName: 'Mèo Miêu',
            service: 'Khám-Điều trị',
            amount: 450000,
            status: 'completed',
            method: 'Thẻ tín dụng',
            description: 'Khám bệnh và điều trị viêm kết mạc',
            transactionId: 'TXN2025121001'
        },
        {
            id: 'PAY006',
            date: '2025-11-20',
            petName: 'Chó Vàng',
            service: 'Khám chuyên sâu',
            amount: 500000,
            status: 'completed',
            method: 'Ví điện tử',
            description: 'Khám chuyên sâu - Kiểm tra hormone',
            transactionId: 'TXN2025112001'
        }
    ])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')

    const filteredRecords = useMemo(() => {
        return paymentRecords.filter(record => {
            const matchesSearch = record.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 record.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 record.id.toLowerCase().includes(searchTerm.toLowerCase())
            
            const matchesStatus = statusFilter === 'all' || record.status === statusFilter
            
            return matchesSearch && matchesStatus
        }).sort((a, b) => new Date(b.date) - new Date(a.date))
    }, [paymentRecords, searchTerm, statusFilter])

    // Calculate statistics
    const stats = useMemo(() => {
        const completed = paymentRecords.filter(r => r.status === 'completed').reduce((sum, r) => sum + r.amount, 0)
        const pending = paymentRecords.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0)
        const total = completed + pending

        return {
            totalAmount: total,
            completedAmount: completed,
            pendingAmount: pending,
            completedCount: paymentRecords.filter(r => r.status === 'completed').length,
            pendingCount: paymentRecords.filter(r => r.status === 'pending').length
        }
    }, [paymentRecords])

    const getStatusBadge = (status) => {
        switch(status) {
            case 'completed':
                return { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Đã thanh toán' }
            case 'pending':
                return { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock, label: 'Chờ thanh toán' }
            case 'failed':
                return { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle, label: 'Thất bại' }
            default:
                return { bg: 'bg-gray-100', text: 'text-gray-800', icon: AlertCircle, label: 'Không xác định' }
        }
    }

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        return date.toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' })
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Lịch sử thanh toán</h1>
                <p className="text-slate-500 mt-1">Xem chi tiết tất cả các giao dịch thanh toán</p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Tổng chi tiêu</p>
                    <p className="text-2xl font-bold text-blue-700 mt-1">{formatCurrency(stats.totalAmount)}</p>
                </div>
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Đã thanh toán</p>
                    <p className="text-lg font-bold text-emerald-600 mt-1">{formatCurrency(stats.completedAmount)}</p>
                    <p className="text-xs text-slate-500 mt-1">{stats.completedCount} giao dịch</p>
                </div>
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Chờ thanh toán</p>
                    <p className="text-lg font-bold text-amber-600 mt-1">{formatCurrency(stats.pendingAmount)}</p>
                    <p className="text-xs text-slate-500 mt-1">{stats.pendingCount} giao dịch</p>
                </div>
                <div className="panel p-4">
                    <p className="text-sm text-slate-500">Tổng giao dịch</p>
                    <p className="text-2xl font-bold text-violet-600 mt-1">{paymentRecords.length}</p>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="space-y-4">
                <div className="relative">
                    <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo tên thú nuôi, dịch vụ hoặc ID giao dịch..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-shell"
                    />
                </div>

                {/* Status Filter */}
                <div className="flex gap-2 flex-wrap">
                    <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-4 py-2 rounded-xl transition ${statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                        Tất cả
                    </button>
                    <button
                        onClick={() => setStatusFilter('completed')}
                        className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${statusFilter === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                        <CheckCircle size={16} /> Đã thanh toán
                    </button>
                    <button
                        onClick={() => setStatusFilter('pending')}
                        className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${statusFilter === 'pending' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                        <Clock size={16} /> Chờ thanh toán
                    </button>
                </div>
            </div>

            {/* Payment Records Table */}
            <div className="table-shell">
                {filteredRecords.length === 0 ? (
                    <div className="p-12 text-center">
                        <CreditCard size={48} className="mx-auto text-slate-300 mb-4" />
                        <p className="text-slate-500 text-lg">Không có giao dịch nào</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="table-head">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Mã giao dịch</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ngày</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Thú nuôi</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Dịch vụ</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Số tiền</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Phương thức</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRecords.map((record) => {
                                    const statusInfo = getStatusBadge(record.status)
                                    const StatusIcon = statusInfo.icon
                                    
                                    return (
                                        <tr key={record.id} className="table-row">
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{record.id}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{formatDate(record.date)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-900">{record.petName}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{record.service}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(record.amount)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{record.method}</td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`badge ${statusInfo.bg} ${statusInfo.text}`}>
                                                    <StatusIcon size={14} />
                                                    {statusInfo.label}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Summary */}
            <div className="panel p-4">
                <p className="text-sm text-slate-600">
                    Hiển thị <strong>{filteredRecords.length}</strong> giao dịch trong tổng số <strong>{paymentRecords.length}</strong> giao dịch
                </p>
            </div>
        </div>
    )
}

export default CustomerPaymentHistory
