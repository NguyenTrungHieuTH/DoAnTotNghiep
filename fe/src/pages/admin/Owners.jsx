import React, { useState } from 'react'
import { Search } from 'lucide-react'

const AdminOwners = () => {
    const [owners, setOwners] = useState([
        {
            id: 1,
            name: 'Nguyễn Văn A',
            email: 'nguyenvana@email.com',
            phone: '0901234567',
            address: '123 Đường Lê Lợi, Q1, TP.HCM',
            petsCount: 2
        },
        {
            id: 2,
            name: 'Trần Thị B',
            email: 'tranthib@email.com',
            phone: '0912345678',
            address: '456 Đường Nguyễn Huệ, Q3, TP.HCM',
            petsCount: 1
        }
    ])
    const [searchTerm, setSearchTerm] = useState('')

    const filteredOwners = owners.filter(owner =>
        owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        owner.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Quản lý chủ nuôi</h1>
                <p className="text-slate-500 mt-1">Tổng cộng: {owners.length} chủ nuôi</p>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm chủ nuôi..."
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
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Điện thoại</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Địa chỉ</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Số thú nuôi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOwners.map((owner) => (
                            <tr key={owner.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{owner.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.email}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.phone}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.address}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{owner.petsCount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredOwners.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        Không tìm thấy chủ nuôi nào
                    </div>
                )}
            </div>
        </div>
    )
}

export default AdminOwners
