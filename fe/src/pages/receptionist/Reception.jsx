import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus, Search, Clock, X, CreditCard } from 'lucide-react'
import { medicalRecordsService } from '../../utils/medicalRecordsService'

const ReceptionistReception = () => {
    const [checkIns, setCheckIns] = useState([
        { id: 1, pet: 'Mèo Miêu', owner: 'Nguyễn Văn A', time: '09:15 AM', status: 'checked-in' },
        { id: 2, pet: 'Chó Vàng', owner: 'Trần Thị B', time: '10:45 AM', status: 'waiting' },
        { id: 3, pet: 'Chó Đen', owner: 'Lê Văn C', time: '11:20 AM', status: 'completed' }
    ])
    const [searchTerm, setSearchTerm] = useState('')

    // Modal / form state for new check-in
    const [showModal, setShowModal] = useState(false)
    const [petName, setPetName] = useState('')
    const [ownerName, setOwnerName] = useState('')
    // phone search + owners mock
    const [phoneNumber, setPhoneNumber] = useState('')
    const [owners, setOwners] = useState([
        { id: 1, name: 'Nguyễn Văn A', phone: '0901234567', address: '123 Đường ABC, Quận 1' },
        { id: 2, name: 'Trần Thị B', phone: '0912345678', address: '456 Đường XYZ, Quận 2' },
        { id: 3, name: 'Lê Văn C', phone: '0923456789', address: '789 Đường DEF, Quận 3' }
    ])
    const [isNewOwner, setIsNewOwner] = useState(false)
    const [ownerSearchNotFound, setOwnerSearchNotFound] = useState(false)
    const [ownerStep, setOwnerStep] = useState('search') // 'search' | 'createOwner' | 'createPet' | 'createExam'
    const [currentOwnerId, setCurrentOwnerId] = useState(null)

    // New owner fields
    const [ownerEmail, setOwnerEmail] = useState('')
    const [ownerAddress, setOwnerAddress] = useState('')

    // Pets mock data
    const [pets, setPets] = useState([
        { id: 1, ownerId: 1, name: 'Mèo Miêu', species: 'Mèo', breed: 'Anh lông dài', age: '2', gender: 'male' },
        { id: 2, ownerId: 1, name: 'Chó Vàng', species: 'Chó', breed: 'Poodle', age: '3', gender: 'female' },
        { id: 3, ownerId: 2, name: 'Chó Đen', species: 'Chó', breed: 'Becgie', age: '1', gender: 'male' }
    ])
    const [selectedPetId, setSelectedPetId] = useState(null)
    const [showAddPetForm, setShowAddPetForm] = useState(false)
    const [petEditId, setPetEditId] = useState(null)
    const [petDetails, setPetDetails] = useState(null)

    // New pet fields (when creating pet after owner)
    const [newPetName, setNewPetName] = useState('')
    const [newPetSpecies, setNewPetSpecies] = useState('')
    const [newPetBreed, setNewPetBreed] = useState('')
    const [newPetAge, setNewPetAge] = useState('')
    const [newPetGender, setNewPetGender] = useState('')
    // Exam step fields
    const [doctors] = useState([
        { id: 1, name: 'Dr. Nguyễn Văn A', room: 'Phòng 101' },
        { id: 2, name: 'Dr. Trần Thị B', room: 'Phòng 102' }
    ])
    const [examDate, setExamDate] = useState('')
    const [examTime, setExamTime] = useState('')
    const [examDoctor, setExamDoctor] = useState('')
    const [examRoom, setExamRoom] = useState('')
    const [examPurpose, setExamPurpose] = useState('')
    const [petWeight, setPetWeight] = useState('')
    const [ownerPhone, setOwnerPhone] = useState('')
    // Receipt state
    const [submittedExam, setSubmittedExam] = useState(null)

    // Payment state
    const [showPaymentModal, setShowPaymentModal] = useState(false)
    const [paymentData, setPaymentData] = useState(null)
    const [paymentAmount, setPaymentAmount] = useState('')
    const [serviceCost, setServiceCost] = useState(250000)
    const [medicinesCost, setMedicinesCost] = useState(0)

    const filteredCheckIns = checkIns.filter(check =>
        check.pet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        check.owner.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const [activeTab, setActiveTab] = useState('waitlist') // 'waitlist' | 'inExam' | 'toPay'

    const waitlist = checkIns.filter(c => c.status === 'checked-in')
    const inExam = checkIns.filter(c => c.status === 'waiting')
    const toPay = checkIns.filter(c => c.status === 'completed')

    // Đồng bộ danh sách check-in với localStorage để các màn khác (như Lịch sử thanh toán) có thể đọc được
    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('checkIns') || '[]')
            if (stored && Array.isArray(stored) && stored.length > 0) {
                setCheckIns(stored)
            } else {
                // Nếu chưa có gì trong localStorage, lưu danh sách mặc định hiện tại vào
                localStorage.setItem('checkIns', JSON.stringify(checkIns))
            }
        } catch (e) {
            console.error('Failed to load check-ins from localStorage', e)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem('checkIns', JSON.stringify(checkIns))
        } catch (e) {
            console.error('Failed to save check-ins to localStorage', e)
        }
    }, [checkIns])

    const formatCurrentTime = () => {
        const now = new Date()
        let hours = now.getHours()
        const minutes = now.getMinutes().toString().padStart(2, '0')
        const ampm = hours >= 12 ? 'PM' : 'AM'
        hours = hours % 12
        hours = hours ? hours : 12
        return `${hours}:${minutes} ${ampm}`
    }

    const openModal = () => {
        setPetName('')
        setOwnerName('')
        setPhoneNumber('')
        setIsNewOwner(false)
        setOwnerSearchNotFound(false)
        setOwnerStep('search')
        setOwnerEmail('')
        setOwnerAddress('')
        setNewPetName('')
        setNewPetSpecies('')
        setNewPetBreed('')
        setNewPetAge('')
        setNewPetGender('')
        setExamDate('')
        setExamTime('')
        setExamDoctor('')
        setExamRoom('')
        setExamPurpose('')
        setPetWeight('')
        setOwnerPhone('')
        setSubmittedExam(null)
        setCurrentOwnerId(null)
        setSelectedPetId(null)
        setShowAddPetForm(false)
        setShowModal(true) // ctrl shift f de tim setShowModal.
    }

    const closeModal = () => {
        setShowModal(false)
        setSubmittedExam(null)
    }

    // submit when on search step (quick check-in)
    const handleSubmit = (e) => {
        e.preventDefault()
        if (!petName.trim() || !ownerName.trim()) return

        // If creating a new owner via quick flow, add to owners list
        if (isNewOwner && ownerSearchNotFound) {
            const newOwner = { id: Date.now(), name: ownerName.trim(), phone: phoneNumber.trim(), email: ownerEmail, address: ownerAddress }
            setOwners(prev => [newOwner, ...prev])
        }

        const newCheck = {
            id: Date.now(),
            pet: petName.trim(),
            owner: ownerName.trim(),
            time: formatCurrentTime(),
            status: 'checked-in'
        }

        setCheckIns(prev => [newCheck, ...prev])
        closeModal()
    }

    // Handle check-in from appointments via navigation state
    const location = useLocation()
    useEffect(() => {
        const state = location && location.state
        if (state && state.fromAppointment) {
            const apt = state.fromAppointment
            // Find or create owner
            const foundOwner = owners.find(o => o.name === apt.owner)
            if (foundOwner) {
                setCurrentOwnerId(foundOwner.id)
                // Find pet or create temp pet
                const foundPet = pets.find(p => p.ownerId === foundOwner.id && p.name === apt.pet)
                if (foundPet) {
                    setSelectedPetId(foundPet.id)
                } else {
                    // Create temp pet
                    const tempId = Date.now()
                    setPets(prev => [{ id: tempId, ownerId: foundOwner.id, name: apt.pet, species: '', breed: '', age: '', gender: '' }, ...prev])
                    setSelectedPetId(tempId)
                }
                // Prefill form
                setOwnerName(foundOwner.name)
                setExamDate(apt.date || '')
                setExamTime(apt.time || '')
                setExamDoctor(apt.doctor || doctors[0]?.name || '')
                setExamPurpose(apt.reason || '')
                setOwnerStep('createExam')
                setShowModal(true)
            }
            // Clear state
            try {
                window.history.replaceState({}, document.title, window.location.pathname)
            } catch (e) {}
        } else {
            // Fallback: check localStorage
            try {
                const saved = localStorage.getItem('appointmentTransfer')
                if (saved) {
                    const apt = JSON.parse(saved)
                    const foundOwner = owners.find(o => o.name === apt.owner)
                    if (foundOwner) {
                        setCurrentOwnerId(foundOwner.id)
                        const foundPet = pets.find(p => p.ownerId === foundOwner.id && p.name === apt.pet)
                        if (foundPet) {
                            setSelectedPetId(foundPet.id)
                        } else {
                            const tempId = Date.now()
                            setPets(prev => [{ id: tempId, ownerId: foundOwner.id, name: apt.pet, species: '', breed: '', age: '', gender: '' }, ...prev])
                            setSelectedPetId(tempId)
                        }
                        setOwnerName(foundOwner.name)
                        setExamDate(apt.date || '')
                        setExamTime(apt.time || '')
                        setExamDoctor(apt.doctor || doctors[0]?.name || '')
                        setExamPurpose(apt.reason || '')
                        setOwnerStep('createExam')
                        setShowModal(true)
                        localStorage.removeItem('appointmentTransfer')
                    }
                }
            } catch (e) {}
        }
    }, [location, owners, pets, doctors])

    const handleCreateOwner = (e) => {
        e.preventDefault()
        if (!ownerName.trim() || !phoneNumber.trim()) return
        const newOwner = { id: Date.now(), name: ownerName.trim(), phone: phoneNumber.trim(), email: ownerEmail.trim(), address: ownerAddress.trim() }
        setOwners(prev => [newOwner, ...prev])
        setIsNewOwner(false)
        setOwnerSearchNotFound(false)
        setCurrentOwnerId(newOwner.id)
        setOwnerName(newOwner.name)
        setOwnerPhone(phoneNumber.trim())
        setOwnerAddress(ownerAddress.trim())
        setOwnerStep('createPet')
    }

    const handleAddPet = (e) => {
        e.preventDefault()
        if (!newPetName.trim() || !ownerName.trim()) return
        // create pet under current owner (if currentOwnerId not set, try to find owner by phone)
        let ownerId = currentOwnerId
        if (!ownerId) {
            const foundOwner = owners.find(o => o.phone === phoneNumber.trim() || o.name === ownerName.trim())
            ownerId = foundOwner ? foundOwner.id : Date.now()
        }

        const newPetData = {
            id: Date.now(),
            ownerId,
            name: newPetName.trim(),
            species: newPetSpecies.trim(),
            breed: newPetBreed.trim(),
            age: newPetAge.trim(),
            gender: newPetGender
        }

        setPets(prev => [newPetData, ...prev])
        setSelectedPetId(newPetData.id)
        // prefill exam date/time with today/now and move directly to exam
        setExamDate(() => {
            const d = new Date()
            return d.toISOString().slice(0, 10)
        })
        setExamTime(() => {
            const d = new Date()
            return d.toTimeString().slice(0,5)
        })
        setExamDoctor(doctors[0]?.name || '')
        setExamPurpose('')
        setOwnerStep('createExam')
    }

    const handleAcceptExam = (e) => {
        e.preventDefault()
        if (!selectedPetId || !ownerName.trim()) return

        const selectedPet = pets.find(p => p.id === selectedPetId)
        if (!selectedPet) return

        const newCheck = {
            id: Date.now(),
            pet: selectedPet.name.trim(),
            owner: ownerName.trim(),
            time: `${examTime}`,
            date: examDate,
            doctor: examDoctor,
            room: examRoom,
            purpose: examPurpose,
            petWeight: petWeight,
            petGender: selectedPet.gender,
            ownerPhone: ownerPhone,
            ownerAddress: ownerAddress,
            status: 'checked-in'
        }

        setCheckIns(prev => [newCheck, ...prev])
        // Generate order number and show receipt
        const orderNum = `PK${Date.now().toString().slice(-6)}`
        setSubmittedExam({
            ...newCheck,
            orderNum
        })
    }

    const handleAddPetFromExam = (e) => {
        e.preventDefault()
        if (!newPetName.trim() || !newPetSpecies.trim()) return

        const newPetData = {
            id: Date.now(),
            ownerId: currentOwnerId,
            name: newPetName.trim(),
            species: newPetSpecies.trim(),
            breed: newPetBreed.trim(),
            age: newPetAge.trim(),
            gender: newPetGender
        }

        setPets(prev => [newPetData, ...prev])
        setSelectedPetId(newPetData.id)
        setNewPetName('')
        setNewPetSpecies('')
        setNewPetBreed('')
        setNewPetAge('')
        setNewPetGender('')
        setShowAddPetForm(false)
    }

    const handleEditPet = (pet) => {
        setPetEditId(pet.id)
        setNewPetName(pet.name)
        setNewPetSpecies(pet.species)
        setNewPetBreed(pet.breed)
        setNewPetAge(pet.age)
        setNewPetGender(pet.gender)
        setShowAddPetForm(true)
    }

    const handleDeletePet = (petId) => {
        if (!confirm('Bạn có chắc chắn muốn xóa thú nuôi này?')) return
        setPets(prev => prev.filter(p => p.id !== petId))
        if (selectedPetId === petId) setSelectedPetId(null)
    }

    const handleViewPet = (pet) => {
        setPetDetails(pet)
    }

    const handleSavePet = (e) => {
        e.preventDefault()
        if (!newPetName.trim() || !newPetSpecies.trim()) return
        if (petEditId) {
            // update
            setPets(prev => prev.map(p => p.id === petEditId ? { ...p, name: newPetName.trim(), species: newPetSpecies.trim(), breed: newPetBreed.trim(), age: newPetAge.trim(), gender: newPetGender } : p))
            setSelectedPetId(petEditId)
            setPetEditId(null)
        } else {
            const newPetData = {
                id: Date.now(),
                ownerId: currentOwnerId,
                name: newPetName.trim(),
                species: newPetSpecies.trim(),
                breed: newPetBreed.trim(),
                age: newPetAge.trim(),
                gender: newPetGender
            }
            setPets(prev => [newPetData, ...prev])
            setSelectedPetId(newPetData.id)
            // Chuyển sang bước khám bệnh
            setOwnerStep('createExam')
        }

        // clear form
        setNewPetName('')
        setNewPetSpecies('')
        setNewPetBreed('')
        setNewPetAge('')
        setNewPetGender('')
        setShowAddPetForm(false)
    }

    const handlePrintExam = () => {
        if (!submittedExam) return
        const printWindow = window.open('', '', 'width=600,height=800')
        const content = `
<!DOCTYPE html>
<html>
<head>
    <title>Phiếu Khám Bệnh</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .receipt { width: 400px; margin: 0 auto; border: 2px solid #333; padding: 20px; }
        h2 { text-align: center; }
        .divider { border-top: 1px solid #333; margin: 10px 0; }
        .info { margin: 10px 0; }
        .label { font-weight: bold; }
        @media print { body { margin: 0; } }
    </style>
</head>
<body>
    <div class="receipt">
        <h2>PHIẾU KHÁM BỆNH THÚ Y</h2>
        <div class="divider"></div>
        <div class="info">
            <span class="label">Số thứ tự:</span> ${submittedExam.orderNum}
        </div>
        <div class="divider"></div>
        <div class="info">
            <div><span class="label">Chủ nuôi:</span> ${submittedExam.owner}</div>
            <div><span class="label">Thú nuôi:</span> ${submittedExam.pet}</div>
            <div><span class="label">Ngày khám:</span> ${submittedExam.date}</div>
            <div><span class="label">Giờ khám:</span> ${submittedExam.time}</div>
            <div><span class="label">Bác sĩ:</span> ${submittedExam.doctor}</div>
        </div>
        <div class="divider"></div>
        <div class="info">
            <div><span class="label">Lý do khám:</span></div>
            <div>${submittedExam.reason || 'Không có'}</div>
        </div>
        <div class="divider"></div>
        <div class="info" style="text-align: center; font-size: 12px;">
            Ngày lập: ${new Date().toLocaleDateString('vi-VN')}
        </div>
    </div>
</body>
</html>
        `
        printWindow.document.write(content)
        printWindow.document.close()
        printWindow.print()
    }

    const handlePhoneSearch = () => {
        const phone = phoneNumber.trim()
        if (!phone) return
        const found = owners.find(o => o.phone === phone)
        if (found) {
            setOwnerName(found.name)
            setIsNewOwner(false)
            setOwnerSearchNotFound(false)
            setOwnerStep('createPet')
        } else {
            setOwnerName('')
            setIsNewOwner(true)
            setOwnerSearchNotFound(true)
        }
    }

    const getFilteredOwners = () => {
        const phone = phoneNumber.trim()
        if (!phone) return []
        return owners.filter(o => o.phone.includes(phone))
    }

    const handleSelectOwner = (owner) => {
        setOwnerName(owner.name)
        setPhoneNumber(owner.phone)
        setOwnerPhone(owner.phone)
        setOwnerAddress(owner.address || '')
        setCurrentOwnerId(owner.id)
        setIsNewOwner(false)
        setOwnerSearchNotFound(false)
        setSelectedPetId(null)
        setShowAddPetForm(false)
        setOwnerStep('createExam')
    }

    const openPaymentModal = (checkIn) => {
        // Tìm hồ sơ bệnh án tương ứng đã được dược sĩ cấp phát để lấy danh sách thuốc + tiền thuốc
        let dispensedMedicines = []
        let medicinesCostTotal = 0
        try {
            const allRecords = medicalRecordsService.getAllRecords()
            const matched = allRecords
                .filter(r =>
                    r.pharmacistFulfilled &&
                    r.patient &&
                    r.patient.owner === checkIn.owner &&
                    r.patient.petName === checkIn.pet
                )
                .sort((a, b) => {
                    const at = a.pharmacistFulfilledAt || a.createdAt || ''
                    const bt = b.pharmacistFulfilledAt || b.createdAt || ''
                    return bt.localeCompare(at)
                })

            if (matched.length > 0) {
                const record = matched[0]
                dispensedMedicines = Array.isArray(record.dispensedMedicines) ? record.dispensedMedicines : []

                if (typeof record.totalMedicinesCost === 'number') {
                    medicinesCostTotal = record.totalMedicinesCost
                } else if (dispensedMedicines.length > 0) {
                    medicinesCostTotal = dispensedMedicines.reduce((sum, m) => sum + (m.cost || 0), 0)
                }
            }
        } catch (e) {
            console.error('Failed to load medicines for payment', e)
        }

        // Bổ sung "reason" từ "purpose" để dùng chung cho hóa đơn và modal
        setPaymentData({
            ...checkIn,
            reason: checkIn.reason || checkIn.purpose || '',
            medicines: dispensedMedicines
        })
        setServiceCost(250000)
        setMedicinesCost(medicinesCostTotal)
        setPaymentAmount((250000 + medicinesCostTotal).toString())
        setShowPaymentModal(true)
    }

    const closePaymentModal = () => {
        setShowPaymentModal(false)
        setPaymentData(null)
        setPaymentAmount('')
    }

    const handlePaymentConfirm = (e) => {
        e.preventDefault()
        if (!paymentData || !paymentAmount) return

        const payment = {
            id: Date.now(),
            pet: paymentData.pet,
            owner: paymentData.owner,
            amount: parseInt(paymentAmount),
            serviceCost: serviceCost,
            medicinesCost: medicinesCost,
            medicines: paymentData.medicines || [],
            date: new Date().toLocaleDateString('vi-VN'),
            time: new Date().toLocaleTimeString('vi-VN'),
            doctor: paymentData.doctor || 'N/A',
            reason: paymentData.reason || paymentData.purpose || 'N/A',
            orderNum: paymentData.orderNum || ''
        }

        // Save to localStorage
        const payments = JSON.parse(localStorage.getItem('payments') || '[]')
        payments.push(payment)
        localStorage.setItem('payments', JSON.stringify(payments))

        // Remove from checkIns
        setCheckIns(prev => prev.filter(c => c.id !== paymentData.id))
        
        // Print invoice
        handlePrintPayment(payment)
        
        closePaymentModal()
    }

    const handlePrintPayment = (payment) => {
        const printWindow = window.open('', '', 'width=600,height=800')
        const formatAmount = (amount) => amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })
        const content = `
<!DOCTYPE html>
<html>
<head>
    <title>Hóa đơn thanh toán</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .receipt { width: 400px; margin: 0 auto; border: 2px solid #333; padding: 20px; }
        h2 { text-align: center; color: #333; }
        .divider { border-top: 1px solid #333; margin: 10px 0; }
        .info { margin: 10px 0; font-size: 14px; }
        .label { font-weight: bold; color: #333; }
        .amount { font-size: 18px; font-weight: bold; color: #d4af37; }
        .row { display: flex; justify-content: space-between; }
        @media print { body { margin: 0; } .receipt { border: none; width: 100%; } }
    </style>
</head>
<body>
    <div class="receipt">
        <h2>HÓA ĐƠN THANH TOÁN</h2>
        <h3 style="text-align: center; color: #666; margin-top: 5px; font-size: 12px;">PHÒNG KHÁM THÚ Y CHUYÊN nghiệp</h3>
        <div class="divider"></div>
        
        <div class="info">
            <div class="row">
                <span class="label">Số hóa đơn:</span>
                <span>${payment.id}</span>
            </div>
            <div class="row" style="margin-top: 5px;">
                <span class="label">Ngày:</span>
                <span>${payment.date}</span>
            </div>
            <div class="row" style="margin-top: 5px;">
                <span class="label">Giờ:</span>
                <span>${payment.time}</span>
            </div>
        </div>
        
        <div class="divider"></div>
        
        <div class="info">
            <div><span class="label">Chủ nuôi:</span> ${payment.owner}</div>
            <div style="margin-top: 8px;"><span class="label">Thú nuôi:</span> ${payment.pet}</div>
            <div style="margin-top: 8px;"><span class="label">Bác sĩ:</span> ${payment.doctor}</div>
            <div style="margin-top: 8px;"><span class="label">Lý do khám:</span> ${payment.reason}</div>
        </div>
        
        <div class="divider"></div>
        
        <div class="info">
            <div class="row" style="margin-bottom: 10px;">
                <span class="label">Dịch vụ khám bệnh:</span>
                <span>${payment.serviceCost.toLocaleString('vi-VN')} VND</span>
            </div>
            ${payment.medicines && payment.medicines.length > 0 ? `
            <div style="margin: 8px 0; font-size: 12px;">
                <div class="label">Thuốc được phát:</div>
                ${payment.medicines.map(m => `<div style="margin: 4px 0;">+ ${m.name} x${m.quantity}: ${(m.cost || 0).toLocaleString('vi-VN')} VND</div>`).join('')}
            </div>
            ` : ''}
            <div class="divider" style="border-top: 2px solid #333; margin: 8px 0;"></div>
            <div class="row" style="margin-top: 10px;">
                <span class="label" style="font-size: 16px;">TỔNG TIỀN:</span>
                <span class="amount">${payment.amount.toLocaleString('vi-VN')} VND</span>
            </div>
        </div>
        
        <div class="divider" style="margin: 15px 0;"></div>
        
        <div class="info" style="text-align: center;">
            <div style="font-size: 12px; color: #666;">Cảm ơn quý khách đã sử dụng dịch vụ</div>
            <div style="font-size: 11px; color: #999; margin-top: 10px;">Ngày lập: ${new Date().toLocaleDateString('vi-VN')}</div>
        </div>
    </div>
</body>
</html>
        `
        printWindow.document.write(content)
        printWindow.document.close()
        printWindow.print()
    }

    return (
        <div className="space-y-6">
            <div className="panel-header">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Tiếp đón</h1>
                    <p className="text-slate-500 mt-1">Quản lý check-in thú nuôi</p>
                </div>
                <button onClick={openModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
                    <Plus size={20} />
                    Tiếp nhận khách hàng
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Tìm kiếm..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-shell"
                />
            </div>

            {/* Tabs: Phòng chờ / Đang khám / Chờ thanh toán */}
            <div className="panel overflow-hidden">
                <div className="flex border-b border-slate-200">
                    <button onClick={() => setActiveTab('waitlist')} className={`flex-1 py-3 text-center ${activeTab === 'waitlist' ? 'bg-white text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-700'}`}>
                        Phòng chờ ({waitlist.length})
                    </button>
                    <button onClick={() => setActiveTab('inExam')} className={`flex-1 py-3 text-center ${activeTab === 'inExam' ? 'bg-white text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-700'}`}>
                        Đang khám ({inExam.length})
                    </button>
                    <button onClick={() => setActiveTab('toPay')} className={`flex-1 py-3 text-center ${activeTab === 'toPay' ? 'bg-white text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-700'}`}>
                        Chờ thanh toán ({toPay.length})
                    </button>
                </div>

                <div className="p-4">
                    <table className="w-full">
                        <thead className="table-head">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Số thứ tự / Thú nuôi</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Chủ nuôi</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Giờ</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Trạng thái</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(activeTab === 'waitlist' ? waitlist : activeTab === 'inExam' ? inExam : toPay)
                                .filter(check => {
                                    if (!searchTerm) return true
                                    return check.pet.toLowerCase().includes(searchTerm.toLowerCase()) || check.owner.toLowerCase().includes(searchTerm.toLowerCase())
                                })
                                .map((check) => (
                                    <tr key={check.id} className="table-row">
                                        <td className="px-6 py-4 text-sm text-gray-900 font-medium">{check.orderNum ? check.orderNum : ''} {check.pet && <span className="ml-2">{check.pet}</span>}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{check.owner}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{check.time}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`badge ${check.status === 'checked-in' ? 'bg-green-100 text-green-800' : check.status === 'waiting' ? 'bg-yellow-100 text-yellow-800' : 'bg-slate-100 text-slate-700'}`}>
                                                {check.status === 'checked-in' ? 'Đã lấy số' : check.status === 'waiting' ? 'Đang khám' : 'Chờ thanh toán'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {check.status === 'completed' && (
                                                <button onClick={() => openPaymentModal(check)} className="px-3 py-1 bg-blue-100 text-blue-700 rounded flex items-center gap-1 hover:bg-blue-200">
                                                    <CreditCard size={14} /> Thanh toán
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal for Check-in */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40" onClick={closeModal}></div>
                    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-5xl z-10 max-h-[95vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-200 shrink-0">
                            <h2 className="text-xl font-semibold">Tiếp nhận khách hàng</h2>
                            <button type="button" onClick={closeModal} className="p-1 hover:bg-slate-100 rounded-lg">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Body - scrollable */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {/* Step 1: Owner Search */}
                            {ownerStep === 'search' && (
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Số điện thoại chủ nuôi</label>
                                        <div className="flex gap-2">
                                            <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Nhập số điện thoại..." className="flex-1 border border-gray-300 rounded px-3 py-2" />
                                            <button type="button" onClick={handlePhoneSearch} className="px-3 py-2 bg-blue-600 text-white rounded">Tìm</button>
                                            <button type="button" onClick={() => { setOwnerStep('createOwner'); setIsNewOwner(true); setOwnerName(''); setPhoneNumber('') }} className="px-3 py-2 bg-green-100 text-green-800 rounded">+ Khách mới</button>
                                        </div>
                                        {ownerSearchNotFound && (
                                            <p className="text-sm text-yellow-700 mt-1">Không tìm thấy khách, bấm "+ Khách mới" để tạo khách.</p>
                                        )}
                                    </div>

                                    {getFilteredOwners().length > 0 && (
                                        <div>
                                            <p className="text-sm text-gray-600">Danh sách khách hàng:</p>
                                            <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded p-2 mt-2">
                                                {getFilteredOwners().map(owner => (
                                                    <div key={owner.id} onClick={() => handleSelectOwner(owner)} className="p-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 rounded cursor-pointer transition">
                                                        <div className="font-semibold text-gray-900">{owner.name}</div>
                                                        <div className="text-sm text-gray-600">{owner.phone}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Clock size={16} />
                                        <span>Thời gian sẽ được ghi nhận tự động</span>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Create Owner */}
                            {ownerStep === 'createOwner' && (
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Tên chủ nuôi</label>
                                        <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Số điện thoại</label>
                                        <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Email</label>
                                        <input value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Địa chỉ</label>
                                        <input value={ownerAddress} onChange={(e) => setOwnerAddress(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                    </div>

                                    <div className="mt-2 flex justify-between">
                                        <button type="button" onClick={() => setOwnerStep('search')} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Quay lại</button>
                                        <button type="button" onClick={handleCreateOwner} className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">Tạo khách hàng</button>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Create Pet */}
                            {ownerStep === 'createPet' && (
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Tên thú nuôi</label>
                                        <input value={newPetName} onChange={(e) => setNewPetName(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Loài</label>
                                            <input value={newPetSpecies} onChange={(e) => setNewPetSpecies(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Giống</label>
                                            <input value={newPetBreed} onChange={(e) => setNewPetBreed(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Tuổi</label>
                                            <input value={newPetAge} onChange={(e) => setNewPetAge(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Giới tính</label>
                                            <select value={newPetGender} onChange={(e) => setNewPetGender(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2">
                                                <option value="">Chọn giới tính</option>
                                                <option value="male">Đực</option>
                                                <option value="female">Cái</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => setShowAddPetForm(false)} className="flex-1 px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
                                        <button type="button" onClick={handleSavePet} className="flex-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Thêm &amp; Tiếp tục</button>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Create Exam */}
                            {ownerStep === 'createExam' && !submittedExam && (
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-1">Chủ nuôi</label>
                                        <input value={ownerName} readOnly className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2" />
                                    </div>

                                    {!showAddPetForm ? (
                                    <>
                                        <div>
                                            <label className="block text-sm text-gray-700 mb-1">Thú nuôi</label>
                                            <div className="flex gap-2">
                                                <select value={selectedPetId || ''} onChange={(e) => setSelectedPetId(parseInt(e.target.value))} className="flex-1 border border-gray-300 rounded px-3 py-2">
                                                    <option value="">Chọn thú nuôi</option>
                                                    {pets.filter(p => p.ownerId === currentOwnerId).map(pet => (
                                                        <option key={pet.id} value={pet.id}>{pet.name}</option>
                                                    ))}
                                                </select>
                                                <button type="button" onClick={() => { setPetEditId(null); setNewPetName(''); setNewPetSpecies(''); setNewPetBreed(''); setNewPetAge(''); setNewPetGender(''); setShowAddPetForm(true) }} className="px-3 py-2 bg-green-100 text-green-800 rounded">+ Pet</button>
                                            </div>

                                            {/* list owner's pets with actions - only show if not selected */}
                                            {!selectedPetId && (
                                                <div className="mt-3 space-y-2">
                                                    {pets.filter(p => p.ownerId === currentOwnerId).map(pet => (
                                                        <div key={pet.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                            <div>
                                                                <div className="font-semibold">{pet.name}</div>
                                                                <div className="text-sm text-gray-600">{pet.species} • {pet.breed}</div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <button type="button" onClick={() => handleViewPet(pet)} className="px-2 py-1 text-sm bg-white border rounded">Xem</button>
                                                                <button type="button" onClick={() => handleEditPet(pet)} className="px-2 py-1 text-sm bg-blue-50 text-blue-700 border rounded">Sửa</button>
                                                                <button type="button" onClick={() => handleDeletePet(pet.id)} className="px-2 py-1 text-sm bg-red-50 text-red-700 border rounded">Xóa</button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {petDetails && (
                                                <div className="mt-3 p-3 border border-gray-200 rounded bg-white">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <div className="font-semibold">{petDetails.name}</div>
                                                            <div className="text-sm text-gray-600">{petDetails.species} • {petDetails.breed} • {petDetails.age} tuổi</div>
                                                        </div>
                                                        <button type="button" onClick={() => setPetDetails(null)} className="text-sm text-blue-600">Đóng</button>
                                                    </div>
                                                </div>
                                            )}

                                        </div>

                                        {selectedPetId && (
                                            <>
                                                <div className="grid grid-cols-3 gap-2">
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Ngày khám</label>
                                                        <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Giờ khám</label>
                                                        <input type="time" value={examTime} onChange={(e) => setExamTime(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Mục đích</label>
                                                        <select value={examPurpose} onChange={(e) => setExamPurpose(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2">
                                                            <option value="">Chọn mục đích</option>
                                                            <option value="khám-bệnh">Khám bệnh</option>
                                                            <option value="chích-ngừa">Chích ngừa</option>
                                                            <option value="tắm-làm-đẹp">Tắm làm đẹp</option>
                                                            <option value="phẫu-thuật">Phẫu thuật</option>
                                                            <option value="khác">Khác</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-3 gap-2">
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Giới tính (Pet)</label>
                                                        <select value={pets.find(p => p.id === selectedPetId)?.gender || ''} disabled className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2">
                                                            <option value="male">Đực</option>
                                                            <option value="female">Cái</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Cân nặng (kg)</label>
                                                        <input type="number" step="0.1" value={petWeight} onChange={(e) => setPetWeight(e.target.value)} placeholder="VD: 5.5" className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Bác sĩ</label>
                                                        <select value={examDoctor} onChange={(e) => {
                                                            setExamDoctor(e.target.value)
                                                            const selected = doctors.find(d => d.name === e.target.value)
                                                            setExamRoom(selected?.room || '')
                                                        }} className="w-full border border-gray-300 rounded px-3 py-2">
                                                            <option value="">Chọn bác sĩ</option>
                                                            {doctors.map(d => (
                                                                <option key={d.id} value={d.name}>{d.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-3 gap-2">
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Phòng khám</label>
                                                        <input type="text" disabled value={examRoom} className="w-full bg-blue-50 border border-blue-200 rounded px-3 py-2 text-sm font-semibold text-blue-700" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Điện thoại</label>
                                                        <input type="tel" value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} placeholder="0901234567" className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Địa chỉ</label>
                                                        <input type="text" disabled value={ownerAddress} className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm" />
                                                    </div>
                                                </div>

                                                <div className="mt-6 flex justify-between">
                                                    <button type="button" onClick={() => setOwnerStep('search')} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Quay lại</button>
                                                    <button type="button" onClick={handleAcceptExam} className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700">Tiếp nhận</button>
                                                </div>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div className="bg-blue-50 border border-blue-200 rounded p-3">
                                            <h3 className="font-semibold text-gray-900 mb-3">Thêm thú nuôi mới</h3>
                                            <div className="space-y-2">
                                                <div>
                                                    <label className="block text-sm text-gray-700 mb-1">Tên thú nuôi</label>
                                                    <input value={newPetName} onChange={(e) => setNewPetName(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Loài</label>
                                                        <input value={newPetSpecies} onChange={(e) => setNewPetSpecies(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Giống</label>
                                                        <input value={newPetBreed} onChange={(e) => setNewPetBreed(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Tuổi</label>
                                                        <input value={newPetAge} onChange={(e) => setNewPetAge(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 mb-1">Giới tính</label>
                                                        <select value={newPetGender} onChange={(e) => setNewPetGender(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2">
                                                            <option value="">Chọn giới tính</option>
                                                            <option value="male">Đực</option>
                                                            <option value="female">Cái</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button type="button" onClick={() => setShowAddPetForm(false)} className="flex-1 px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
                                                    <button type="button" onClick={handleSavePet} className="flex-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Thêm &amp; Tiếp tục</button>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                                </div>
                            )}

                            {/* Success Message */}
                            {submittedExam && (
                            <div className="space-y-4">
                                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
                                    <div className="text-sm text-green-700 mb-2">✓ Tiếp nhận thành công</div>
                                    <div className="text-3xl font-bold text-green-600">{submittedExam.orderNum}</div>
                                    <div className="text-xs text-green-600 mt-1">Số thứ tự khám bệnh</div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 space-y-3 text-sm">
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Chủ nuôi</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.owner}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Thú nuôi</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.pet}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Giới tính (Pet)</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.petGender === 'male' ? 'Đực' : 'Cái'}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Cân nặng</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.petWeight ? `${submittedExam.petWeight} kg` : 'Chưa cập nhật'}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Mục đích khám</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.purpose || 'Chưa cập nhật'}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Ngày khám</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.date}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Giờ khám</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.time}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Bác sĩ</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.doctor}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Phòng khám</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.room || 'Chưa cập nhật'}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <div className="text-gray-600">Điện thoại chủ nuôi</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.ownerPhone || 'Chưa cập nhật'}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-600">Địa chỉ</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.ownerAddress || 'Chưa cập nhật'}</div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 rounded bg-gray-200 hover:bg-gray-300">Đóng</button>
                                    <button type="button" onClick={handlePrintExam} className="flex-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">In phiếu khám</button>
                                </div>
                            </div>
                        )}
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && paymentData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={closePaymentModal}></div>
                    <form onSubmit={handlePaymentConfirm} className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-md z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Hóa đơn thanh toán</h2>
                            <button type="button" onClick={closePaymentModal} className="p-1 hover:bg-slate-100 rounded-lg">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg space-y-3 mb-4 text-sm max-h-96 overflow-y-auto">
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Chủ nuôi</div>
                                <div className="font-semibold text-gray-900">{paymentData.owner}</div>
                            </div>
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Thú nuôi</div>
                                <div className="font-semibold text-gray-900">{paymentData.pet}</div>
                            </div>
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Bác sĩ</div>
                                <div className="font-semibold text-gray-900">{paymentData.doctor || 'N/A'}</div>
                            </div>
                            <div className="border-b pb-2">
                                <div className="text-gray-600">Lý do khám</div>
                                <div className="font-semibold text-gray-900">{paymentData.reason || 'N/A'}</div>
                            </div>
                            {paymentData.medicines && paymentData.medicines.length > 0 && (
                                <div className="border-t pt-2">
                                    <div className="text-gray-600 font-semibold mb-2">Thuốc được phát:</div>
                                    {paymentData.medicines.map((m, idx) => (
                                        <div key={idx} className="text-xs bg-white p-2 rounded mb-1 flex justify-between">
                                            <span>{m.name} x{m.quantity}</span>
                                            <span className="font-semibold">{(m.cost || 0).toLocaleString('vi-VN')} VND</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2 mb-4 text-sm bg-blue-50 p-3 rounded">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Dịch vụ khám:</span>
                                <span className="font-semibold">{serviceCost.toLocaleString('vi-VN')} VND</span>
                            </div>
                            {medicinesCost > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Chi phí thuốc:</span>
                                    <span className="font-semibold">{medicinesCost.toLocaleString('vi-VN')} VND</span>
                                </div>
                            )}
                            <div className="border-t border-blue-200 pt-2 flex justify-between">
                                <span className="text-gray-800 font-bold">Tổng cộng:</span>
                                <span className="text-lg font-bold text-blue-600">{(serviceCost + medicinesCost).toLocaleString('vi-VN')} VND</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button type="button" onClick={closePaymentModal} className="flex-1 px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
                            <button type="submit" className="flex-1 px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 flex items-center justify-center gap-2">
                                <CreditCard size={16} /> Xác nhận & In
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}

export default ReceptionistReception
