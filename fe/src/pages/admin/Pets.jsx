import React, { useState } from 'react'
import { Search, Eye } from 'lucide-react'

const AdminPets = () => {
    const [pets, setPets] = useState([
        { id: 1, name: 'Mèo Miêu', species: 'Mèo', breed: 'Anh lông dài', owner: 'Nguyễn Văn A', age: 2, weight: 3.5 },
        { id: 2, name: 'Chó Vàng', species: 'Chó', breed: 'Golden Retriever', owner: 'Trần Thị B', age: 3, weight: 25 },
        { id: 3, name: 'Chó Đen', species: 'Chó', breed: 'Việt Đông', owner: 'Lê Văn C', age: 1, weight: 18 }
    ])
    const [searchTerm, setSearchTerm] = useState('')

    const filteredPets = pets.filter(pet =>
        pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pet.owner.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Quản lý thú nuôi</h1>
                <p className="text-slate-500 mt-1">Tổng cộng: {pets.length} thú nuôi</p>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm thú nuôi..."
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
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên thú nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Loài</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Giống</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tuổi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Cân nặng</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPets.map((pet) => (
                            <tr key={pet.id} className="table-row">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{pet.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.species}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.breed}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.owner}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.age} tuổi</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.weight} kg</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredPets.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        Không tìm thấy thú nuôi nào
                    </div>
                )}
            </div>
        </div>
    )
}

export default AdminPets
