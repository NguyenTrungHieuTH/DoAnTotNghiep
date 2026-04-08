import React, { useEffect, useState } from 'react'
import { Plus, Search, X, Stethoscope } from 'lucide-react'
import { api } from '../../utils/apiClient'
import { useAuth } from '../../context/AuthContext'

const CustomerPets = () => {
    const { user } = useAuth()
    const [pets, setPets] = useState([
        { 
            id: 1, 
            name: 'Mèo Miêu', 
            species: 'Mèo', 
            breed: 'Anh lông dài', 
            age: 2, 
            weight: 3.5,
            color: 'Trắng cam',
            microchip: 'MC123456',
            vaccinations: ['Cúm mèo', 'Bệnh truyền nhiễm mèo'],
            allergies: 'Không có',
            medicalHistory: 'Khỏe mạnh'
        },
        { 
            id: 2, 
            name: 'Chó Vàng', 
            species: 'Chó', 
            breed: 'Golden Retriever', 
            age: 3, 
            weight: 25,
            color: 'Vàng đỏ',
            microchip: 'MC654321',
            vaccinations: ['Cúm H5', 'Bệnh dại'],
            allergies: 'Thức ăn có gluten',
            medicalHistory: 'Phẫu thuật bỏ ráy phải năm 2024'
        }
    ])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedPet, setSelectedPet] = useState(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        species: '',
        breed: '',
        age: '',
        weight: '',
        color: '',
        microchip: '',
        allergies: '',
        medicalHistory: ''
    })

    useEffect(() => {
        const loadPets = async () => {
            if (!user) return
            try {
                const data = await api.get('/pets')
                const owned = (data || []).filter(p => p.ownerName === user.name)
                if (owned.length > 0) {
                    const mapped = owned.map(p => ({
                        id: p.id,
                        name: p.name,
                        species: p.species,
                        breed: p.breed || '',
                        age: p.age || '',
                        weight: p.weight || '',
                        color: p.color || '',
                        microchip: p.microchip || '',
                        vaccinations: [],
                        allergies: p.allergies || 'Chưa cập nhật',
                        medicalHistory: p.medicalHistory || 'Chưa cập nhật'
                    }))
                    setPets(mapped)
                }
            } catch (e) {
                console.error('Failed to load customer pets from API', e)
            }
        }

        loadPets()
    }, [user])

    const filteredPets = pets.filter(pet =>
        pet.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Thú nuôi của tôi</h1>
                    <p className="text-slate-500 mt-1">Tổng cộng: {pets.length} thú nuôi</p>
                </div>
                <button
                    onClick={() => {
                        setFormData({ name: '', species: '', breed: '', age: '', weight: '', color: '', microchip: '', allergies: '', medicalHistory: '' })
                        setShowAddModal(true)
                    }}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                    <Plus size={20} />
                    Thêm thú nuôi
                </button>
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

            {/* Cards */}
            <div className="grid grid-cols-1 gap-4">
                {filteredPets.map((pet) => (
                    <div key={pet.id} className="panel p-6 hover:shadow-md transition">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{pet.name}</h3>
                                <p className="text-sm text-gray-600 mt-1">{pet.species} • {pet.breed}</p>
                                <div className="flex gap-6 mt-3 text-sm">
                                    <span className="text-gray-600">Tuổi: <strong>{pet.age}</strong></span>
                                    <span className="text-gray-600">Cân nặng: <strong>{pet.weight} kg</strong></span>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedPet(pet)}
                                className="text-blue-600 hover:text-blue-800 font-medium">
                                Chi tiết →
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Detail Modal */}
            {selectedPet && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex justify-between items-center">
                            <h2 className="text-2xl font-semibold text-slate-900">{selectedPet.name}</h2>
                            <button 
                                onClick={() => setSelectedPet(null)}
                                className="text-slate-500 hover:text-slate-700"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Basic Info */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Thông tin cơ bản</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 p-4 rounded-xl">
                                        <p className="text-sm text-slate-600">Loài</p>
                                        <p className="text-lg font-semibold text-slate-900">{selectedPet.species}</p>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl">
                                        <p className="text-sm text-slate-600">Giống</p>
                                        <p className="text-lg font-semibold text-slate-900">{selectedPet.breed}</p>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl">
                                        <p className="text-sm text-slate-600">Tuổi</p>
                                        <p className="text-lg font-semibold text-slate-900">{selectedPet.age} tuổi</p>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl">
                                        <p className="text-sm text-slate-600">Cân nặng</p>
                                        <p className="text-lg font-semibold text-slate-900">{selectedPet.weight} kg</p>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl">
                                        <p className="text-sm text-slate-600">Màu sắc</p>
                                        <p className="text-lg font-semibold text-slate-900">{selectedPet.color}</p>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl">
                                        <p className="text-sm text-slate-600">Mã Microchip</p>
                                        <p className="text-lg font-semibold text-slate-900">{selectedPet.microchip}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Vaccinations */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Lịch sử tiêm chủng</h3>
                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                    <ul className="space-y-2">
                                        {selectedPet.vaccinations.map((vac, idx) => (
                                            <li key={idx} className="flex items-center text-gray-700">
                                                <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                                                {vac}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Allergies */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Dị ứng</h3>
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                    <p className="text-gray-700">{selectedPet.allergies}</p>
                                </div>
                            </div>

                            {/* Medical History */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Lịch sử bệnh án</h3>
                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                                    <p className="text-gray-700">{selectedPet.medicalHistory}</p>
                                </div>
                            </div>

                            {/* Action Button */}
                            <div className="flex gap-3">
                                <button className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl transition">
                                    <Stethoscope size={18} />
                                    Đặt lịch khám
                                </button>
                                <button 
                                    onClick={() => setSelectedPet(null)}
                                    className="px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 rounded-xl transition"
                                >
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Pet Modal */}
            {showAddModal && (
                <div className="modal-backdrop flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex justify-between items-center">
                            <h2 className="text-2xl font-semibold text-slate-900">Thêm thú nuôi</h2>
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="text-slate-500 hover:text-slate-700"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Tên thú nuôi *</label>
                                    <input
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Loài *</label>
                                    <input
                                        value={formData.species}
                                        onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Giống</label>
                                    <input
                                        value={formData.breed}
                                        onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Tuổi</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.age}
                                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Cân nặng (kg)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={formData.weight}
                                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Màu sắc</label>
                                    <input
                                        value={formData.color}
                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-700 mb-1">Mã microchip</label>
                                    <input
                                        value={formData.microchip}
                                        onChange={(e) => setFormData({ ...formData, microchip: e.target.value })}
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-slate-700 mb-1">Dị ứng</label>
                                <textarea
                                    value={formData.allergies}
                                    onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 h-20 resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-700 mb-1">Lịch sử bệnh án</label>
                                <textarea
                                    value={formData.medicalHistory}
                                    onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
                                    className="w-full border border-slate-300 rounded-xl px-3 py-2 h-20 resize-none"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={async () => {
                                        if (!formData.name.trim() || !formData.species.trim()) {
                                            alert('Vui lòng nhập tên và loài thú nuôi')
                                            return
                                        }

                                        const basePet = {
                                            name: formData.name.trim(),
                                            species: formData.species.trim(),
                                            breed: formData.breed.trim() || null,
                                            age: formData.age ? parseInt(formData.age, 10) : null,
                                            weight: formData.weight ? parseFloat(formData.weight) : null,
                                            color: formData.color.trim() || null,
                                            microchip: formData.microchip.trim() || null,
                                            allergies: formData.allergies.trim() || null,
                                            medicalHistory: formData.medicalHistory.trim() || null,
                                            ownerName: user?.name || null
                                        }

                                        try {
                                            const created = await api.post('/pets', basePet)
                                            const newPet = {
                                                id: created.id,
                                                name: created.name,
                                                species: created.species,
                                                breed: created.breed || '',
                                                age: created.age || '',
                                                weight: created.weight || '',
                                                color: created.color || '',
                                                microchip: created.microchip || '',
                                                vaccinations: [],
                                                allergies: created.allergies || 'Không có',
                                                medicalHistory: created.medicalHistory || 'Chưa cập nhật'
                                            }
                                            setPets(prev => [newPet, ...prev])
                                            setShowAddModal(false)
                                        } catch (e) {
                                            console.error('Failed to create pet', e)
                                            alert('Không thể lưu thú nuôi. Vui lòng thử lại.')
                                        }
                                    }}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl transition font-medium"
                                >
                                    Lưu
                                </button>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 rounded-xl transition font-medium"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomerPets
