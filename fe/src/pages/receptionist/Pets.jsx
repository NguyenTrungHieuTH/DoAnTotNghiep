import React, { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '../../utils/apiClient'

const ReceptionistPets = () => {
    const [pets, setPets] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    useEffect(() => {
        const loadPets = async () => {
            const data = await api.get('/pets')
            const mapped = (data || []).map((pet) => ({
                ...pet,
                owner: pet.ownerName || ''
            }))
            setPets(mapped)
        }
        loadPets()
    }, [])


    // Pets CRUD state
    const [showPetModal, setShowPetModal] = useState(false)
    const [isViewing, setIsViewing] = useState(false)
    const [editingPet, setEditingPet] = useState(null)
    const [formName, setFormName] = useState('')
    const [formSpecies, setFormSpecies] = useState('')
    const [formOwner, setFormOwner] = useState('')
    const [formBreed, setFormBreed] = useState('')
    const [formAge, setFormAge] = useState('')
    const [formGender, setFormGender] = useState('')

    const filteredPets = pets.filter(pet =>
        pet.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const openAddPet = () => {
        setEditingPet(null)
        setFormName('')
        setFormSpecies('')
        setFormOwner('')
        setFormBreed('')
        setFormAge('')
        setFormGender('')
        setIsViewing(false)
        setShowPetModal(true)
    }

    const openEditPet = (pet) => {
        setEditingPet(pet)
        setFormName(pet.name)
        setFormSpecies(pet.species)
        setFormOwner(pet.owner || '')
        setFormBreed(pet.breed || '')
        setFormAge(pet.age || '')
        setFormGender(pet.gender || '')
        setIsViewing(false)
        setShowPetModal(true)
    }

    const openViewPet = (pet) => {
        setEditingPet(pet)
        setFormName(pet.name)
        setFormSpecies(pet.species)
        setFormOwner(pet.owner || '')
        setFormBreed(pet.breed || '')
        setFormAge(pet.age || '')
        setFormGender(pet.gender || '')
        setIsViewing(true)
        setShowPetModal(true)
    }

    const closePetModal = () => {
        setShowPetModal(false)
        setEditingPet(null)
        setIsViewing(false)
    }

    const handleSavePet = async (e) => {
        e.preventDefault()
        if (!formName.trim() || !formSpecies.trim()) return
        if (editingPet) {
            const updated = await api.put(`/pets/${editingPet.id}`, {
                name: formName.trim(),
                species: formSpecies.trim(),
                ownerName: formOwner.trim(),
                breed: formBreed.trim(),
                age: formAge.trim(),
                gender: formGender
            })
            setPets(prev => prev.map(p => p.id === editingPet.id ? { ...updated, owner: updated.ownerName || formOwner.trim() } : p))
        } else {
            const created = await api.post('/pets', {
                name: formName.trim(),
                species: formSpecies.trim(),
                ownerName: formOwner.trim(),
                breed: formBreed.trim(),
                age: formAge.trim(),
                gender: formGender
            })
            setPets(prev => [{ ...created, owner: created.ownerName || formOwner.trim() }, ...prev])
        }
        closePetModal()
    }

    const handleDeletePet = async (petId) => {
        if (!confirm('Bạn có chắc chắn muốn xóa thú nuôi này?')) return
        await api.delete(`/pets/${petId}`)
        setPets(prev => prev.filter(p => p.id !== petId))
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Danh sách thú nuôi</h1>
                    <p className="text-gray-600 mt-1">Tổng cộng: {pets.length} thú nuôi</p>
                </div>
                <div>
                    <button onClick={openAddPet} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Thêm thú nuôi</button>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm thú nuôi..."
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
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tên</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Loài</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Chủ nuôi</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trạng thái</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPets.map((pet) => (
                            <tr key={pet.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{pet.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.species}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{pet.owner}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">Hoạt động</span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex gap-2">
                                        <button onClick={() => openViewPet(pet)} className="px-2 py-1 bg-white border rounded text-sm">Xem</button>
                                        <button onClick={() => openEditPet(pet)} className="px-2 py-1 bg-blue-50 text-blue-700 border rounded text-sm">Sửa</button>
                                        <button onClick={() => handleDeletePet(pet.id)} className="px-2 py-1 bg-red-50 text-red-700 border rounded text-sm">Xóa</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pet modal (add/edit/view) */}
            {showPetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closePetModal}></div>
                    <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">{isViewing ? 'Chi tiết thú nuôi' : editingPet ? 'Sửa thú nuôi' : 'Thêm thú nuôi'}</h2>
                            <button type="button" onClick={closePetModal} className="p-1 hover:bg-gray-100 rounded">Đóng</button>
                        </div>
                        <form onSubmit={handleSavePet} className="space-y-3">
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Tên</label>
                                <input value={formName} onChange={(e) => setFormName(e.target.value)} readOnly={isViewing} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Loài</label>
                                <input value={formSpecies} onChange={(e) => setFormSpecies(e.target.value)} readOnly={isViewing} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Chủ nuôi</label>
                                <input value={formOwner} onChange={(e) => setFormOwner(e.target.value)} readOnly={isViewing} className="w-full border border-gray-300 rounded px-3 py-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm text-gray-700 mb-1">Giống</label>
                                    <input value={formBreed} onChange={(e) => setFormBreed(e.target.value)} readOnly={isViewing} className="w-full border border-gray-300 rounded px-3 py-2" />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-700 mb-1">Tuổi</label>
                                    <input value={formAge} onChange={(e) => setFormAge(e.target.value)} readOnly={isViewing} className="w-full border border-gray-300 rounded px-3 py-2" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-700 mb-1">Giới tính</label>
                                <select value={formGender} onChange={(e) => setFormGender(e.target.value)} disabled={isViewing} className="w-full border border-gray-300 rounded px-3 py-2">
                                    <option value="">Chọn</option>
                                    <option value="male">Đực</option>
                                    <option value="female">Cái</option>
                                </select>
                            </div>
                            <div className="mt-4 flex justify-end gap-3">
                                <button type="button" onClick={closePetModal} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
                                {!isViewing && <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Lưu</button>}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ReceptionistPets
