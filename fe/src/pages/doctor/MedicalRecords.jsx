import React, { useState, useEffect, useMemo } from 'react'
import { medicalRecordsService } from '../../utils/medicalRecordsService'
import { Trash2, Eye, Search } from 'lucide-react'

const DoctorMedicalRecords = () => {
    const [records, setRecords] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedOwner, setSelectedOwner] = useState(null)
    const [selectedPet, setSelectedPet] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadRecords()
    }, [])

    const loadRecords = async () => {
        try {
            setLoading(true)
            const allRecords = await medicalRecordsService.getAllRecords()
            // Ensure we have an array (API might return { data: [...] } or similar)
            const arr = Array.isArray(allRecords) ? allRecords : (allRecords && allRecords.data ? allRecords.data : [])
            setRecords((arr || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
        } catch (error) {
            console.error('Error loading records:', error)
        } finally {
            setLoading(false)
        }
    }

    // Group and organize records by owner and pet
    const groupedData = useMemo(() => {
        const ownerMap = {}
        records.forEach(record => {
            if (!record || !record.patient) return
            const ownerName = record.patient.owner || 'Không rõ'
            const ownerPhone = record.patient.number || ''
            const ownerKey = `${ownerName}-${ownerPhone}`

            if (!ownerMap[ownerKey]) {
                ownerMap[ownerKey] = {
                    owner: ownerName,
                    phone: ownerPhone,
                    pets: {}
                }
            }

            const petName = record.patient.petName || 'Không rõ'
            if (!ownerMap[ownerKey].pets[petName]) {
                ownerMap[ownerKey].pets[petName] = []
            }

            ownerMap[ownerKey].pets[petName].push(record)
        })
        
        return ownerMap
    }, [records])

    // Filter owners based on search
    const filteredOwners = useMemo(() => {
        return Object.values(groupedData).filter(owner => {
            const searchLower = searchTerm.toLowerCase()
            return (
                (owner.owner || '').toLowerCase().includes(searchLower) ||
                (owner.phone || '').toLowerCase().includes(searchLower)
            )
        })
    }, [groupedData, searchTerm])

    const handleDelete = async (recordId) => {
        if (window.confirm('Bạn có chắc muốn xóa hồ sơ này?')) {
            try {
                await medicalRecordsService.deleteRecord(recordId)
                await loadRecords()
                setSelectedOwner(null)
                setSelectedPet(null)
            } catch (error) {
                alert('Lỗi khi xóa hồ sơ bệnh án')
            }
        }
    }

    // Get pet visit records for selected pet
    const petRecords = selectedOwner && selectedPet 
        ? groupedData[`${selectedOwner.owner}-${selectedOwner.phone}`]?.pets[selectedPet] || []
        : []

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Hồ sơ bệnh án</h1>
                <p className="text-gray-600 mt-1">Xem và quản lý hồ sơ bệnh án tất cả chủ thú nuôi</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Left: Owners List with Search */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <h2 className="font-semibold text-lg mb-4">Danh sách chủ thú nuôi</h2>
                        
                        {/* Search Bar */}
                        <div className="mb-4 relative">
                            <Search size={18} className="absolute left-2 top-2.5 text-gray-400"/>
                            <input
                                type="text"
                                placeholder="Tìm theo tên hoặc SĐT..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-8 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        {loading ? (
                            <p className="text-gray-500 text-center py-8">Đang tải...</p>
                        ) : filteredOwners.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">
                                {records.length === 0 ? 'Chưa có hồ sơ bệnh án nào' : 'Không tìm thấy'}
                            </p>
                        ) : (
                            <div className="space-y-2 max-h-[600px] overflow-y-auto">
                                {filteredOwners.map((owner) => (
                                    <button
                                        key={`${owner.owner}-${owner.phone}`}
                                        onClick={() => {
                                            setSelectedOwner(owner)
                                            setSelectedPet(null)
                                        }}
                                        className={`w-full text-left p-3 rounded border transition ${
                                            selectedOwner?.owner === owner.owner && selectedOwner?.phone === owner.phone
                                                ? 'border-indigo-500 bg-indigo-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <p className="font-medium text-sm">{owner.owner}</p>
                                        <p className="text-xs text-gray-600">{owner.phone}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {Object.keys(owner.pets).length} con thú nuôi
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Middle: Pets List */}
                <div className="lg:col-span-1">
                    {selectedOwner ? (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                            <h2 className="font-semibold text-lg mb-4">Danh sách thú nuôi</h2>
                            <p className="text-sm text-gray-600 mb-4 pb-3 border-b">
                                <strong>{selectedOwner.owner}</strong><br/>{selectedOwner.phone}
                            </p>
                            
                            <div className="space-y-2 max-h-[550px] overflow-y-auto">
                                {Object.entries(selectedOwner.pets).map(([petName, visits]) => (
                                    <button
                                        key={petName}
                                        onClick={() => setSelectedPet(petName)}
                                        className={`w-full text-left p-3 rounded border transition ${
                                            selectedPet === petName
                                                ? 'border-indigo-500 bg-indigo-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <p className="font-medium text-sm">{petName}</p>
                                        <p className="text-xs text-gray-600">
                                            Đã đến khám: {visits.length} lần
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Lần cuối: {medicalRecordsService.formatDate(visits[0].createdAt)}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center text-gray-500">
                            <p>Chọn chủ thú nuôi để xem danh sách</p>
                        </div>
                    )}
                </div>

                {/* Right: Visit History and Record Details */}
                <div className="lg:col-span-2">
                    {selectedOwner && selectedPet ? (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                {selectedPet}
                            </h2>
                            <p className="text-gray-600 mb-6 pb-4 border-b">
                                <strong>Chủ:</strong> {selectedOwner.owner} — {selectedOwner.phone}<br/>
                                <strong>Tổng cộng:</strong> {petRecords.length} lần đến khám
                            </p>

                            {/* Visit History Tabs */}
                            <div className="space-y-6">
                                {petRecords.map((record, idx) => (
                                    <div key={record.id} className="border rounded-lg p-4 bg-gray-50">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">
                                                    Lần khám #{petRecords.length - idx}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    {medicalRecordsService.formatDate(record.createdAt)}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(record.id)}
                                                className="inline-flex items-center px-2 py-1 text-red-600 hover:bg-red-50 rounded text-sm border border-red-200"
                                            >
                                                <Trash2 size={12} className="mr-1"/> Xóa
                                            </button>
                                        </div>

                                        <div className="space-y-4 text-sm">
                                            {/* Vitals */}
                                            {record.vitals && Object.keys(record.vitals).some(k => record.vitals[k]) && (
                                                <div>
                                                    <p className="font-medium text-gray-700 mb-2">Chỉ số sức khỏe</p>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {record.vitals.weight && (
                                                            <p className="text-gray-600">Cân nặng: <strong>{record.vitals.weight} kg</strong></p>
                                                        )}
                                                        {record.vitals.temperature && (
                                                            <p className="text-gray-600">Nhiệt độ: <strong>{record.vitals.temperature}°C</strong></p>
                                                        )}
                                                        {record.vitals.pulse && (
                                                            <p className="text-gray-600">Mạch: <strong>{record.vitals.pulse} bpm</strong></p>
                                                        )}
                                                        {record.vitals.respiration && (
                                                            <p className="text-gray-600">Hô hấp: <strong>{record.vitals.respiration} rpm</strong></p>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Symptoms */}
                                            {record.symptoms && (
                                                <div>
                                                    <p className="font-medium text-gray-700">Triệu chứng</p>
                                                    <p className="text-gray-600 mt-1">{record.symptoms}</p>
                                                </div>
                                            )}

                                            {/* Diagnosis */}
                                            {record.diagnosis && (
                                                <div>
                                                    <p className="font-medium text-gray-700">Chẩn đoán</p>
                                                    <p className="text-gray-600 mt-1">{record.diagnosis}</p>
                                                </div>
                                            )}

                                            {/* Treatment Plan */}
                                            {record.treatmentPlan && (
                                                <div>
                                                    <p className="font-medium text-gray-700">Kế hoạch điều trị</p>
                                                    <p className="text-gray-600 mt-1 whitespace-pre-wrap">{record.treatmentPlan}</p>
                                                </div>
                                            )}

                                            {/* Prescriptions */}
                                            {record.prescriptions && record.prescriptions.length > 0 && (
                                                <div>
                                                    <p className="font-medium text-gray-700 mb-2">Đơn thuốc</p>
                                                    <ul className="space-y-1">
                                                        {record.prescriptions.map((p, pidx) => (
                                                            <li key={pidx} className="text-gray-600">
                                                                • <strong>{p.name}</strong> — {p.dosage} — SL: {p.quantity}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center text-gray-500">
                            <Eye size={48} className="mx-auto mb-4 text-gray-300"/>
                            <p>Chọn đơn vị để xem chi tiết</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DoctorMedicalRecords
