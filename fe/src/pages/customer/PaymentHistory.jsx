import React, { useEffect, useState, useMemo } from 'react'
import { Search, Download, Filter, CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { api } from '../../utils/apiClient'
import { useAuth } from '../../context/AuthContext'

const CustomerPaymentHistory = () => {
    const { user } = useAuth()
    const [paymentRecords, setPaymentRecords] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')

    useEffect(() => {
        const loadPayments = async () => {
            if (!user) return
            try {
                const data = await api.get('/payments')
                const mapped = (data || [])
                    .filter(p => p.ownerName && p.ownerName === user.name)
                    .map((p) => ({
                        id: p.transactionId || `PAY${p.id}`,
                        date: p.paidAt || p.createdAt,
                        petName: p.petName || 'N/A',
                        service: p.description || 'Dịch vụ thú y',
                        amount: p.amount,
                        status: p.status || 'completed',
                        method: p.method || 'Tiền mặt',
                        description: p.description || '',
                        transactionId: p.transactionId || ''
                    }))
                setPaymentRecords(mapped)
            } catch (e) {
                console.error('Failed to load customer payments', e)
            }
        }

        loadPayments()
    }, [user])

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
