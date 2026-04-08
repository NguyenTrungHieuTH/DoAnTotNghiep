import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus, Search, Clock, X, CreditCard } from 'lucide-react'
import { medicalRecordsService } from '../../utils/medicalRecordsService'
import { api } from '../../utils/apiClient'

const ReceptionistReception = () => {
    const [checkIns, setCheckIns] = useState([])
    const [searchTerm, setSearchTerm] = useState('')

    // Modal / form state for new check-in
    const [showModal, setShowModal] = useState(false)
    const [petName, setPetName] = useState('')
    const [ownerName, setOwnerName] = useState('')
    const [petSpecies, setPetSpecies] = useState('')
    // phone search + owners (loaded from API)
    const [phoneNumber, setPhoneNumber] = useState('')
    const [owners, setOwners] = useState([])
    const [isNewOwner, setIsNewOwner] = useState(false)
    const [ownerSearchNotFound, setOwnerSearchNotFound] = useState(false)
    const [ownerStep, setOwnerStep] = useState('search') // 'search' | 'createOwner' | 'createPet' | 'createExam'
    const [currentOwnerId, setCurrentOwnerId] = useState(null)

    // New owner fields
    const [ownerEmail, setOwnerEmail] = useState('')
    const [ownerAddress, setOwnerAddress] = useState('')

    // Pets data (loaded from API)
    const [pets, setPets] = useState([])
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
    // Exam step fields - doctors loaded from users API or separate endpoint
    const [doctors, setDoctors] = useState([])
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
        (check.pet || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (check.owner || '').toLowerCase().includes(searchTerm.toLowerCase())
    )

    const [activeTab, setActiveTab] = useState('waitlist') // 'waitlist' | 'inExam' | 'toPay'

    const waitlist = checkIns.filter(c => c.status === 'checked-in')
    const inExam = checkIns.filter(c => c.status === 'waiting')
    const toPay = checkIns.filter(c => c.status === 'completed')

    useEffect(() => {
        const loadCheckIns = async () => {
            try {
                const data = await api.get('/check-ins')
                const mapped = (data || []).map((c) => {
                    let details = {}
                    if (c.detailsJson) {
                        try {
                            details = JSON.parse(c.detailsJson)
                        } catch (e) {
                            console.error('Failed to parse check-in detailsJson', e)
                        }
                    }
                    return {
                        id: c.id,
                        ownerId: c.ownerId,
                        petId: c.petId,
                        appointmentId: c.appointmentId,
                        pet: details.pet || c.petName,
                        owner: details.owner || c.ownerName,
                        date: details.date || c.date || '',
                        time: details.time || c.time || '',
                        status: c.status,
                        orderNum: details.orderNum || '',
                        doctor: details.doctor || c.doctorName || '',
                        reason: details.reason || c.purpose || '',
                        medicines: details.medicines || []
                    }
                })
                setCheckIns(mapped)
            } catch (e) {
                console.error('Failed to load check-ins from API', e)
            }
        }

        loadCheckIns()
        // Load owners, pets and doctors from API
        const loadLookups = async () => {
            try {
                const ownersData = await api.get('/owners')
                setOwners(ownersData || [])
            } catch (e) {
                console.error('Failed to load owners', e)
            }
            try {
                const petsData = await api.get('/pets')
                setPets(petsData || [])
            } catch (e) {
                console.error('Failed to load pets', e)
            }
            try {
                const docs = await api.get('/users?role=doctor')
                setDoctors(docs || [])
                if (docs && docs.length > 0) {
                    setExamDoctor(docs[0].name)
                    setExamRoom(docs[0].room || '')
                }
            } catch (e) {
                console.error('Failed to load doctors', e)
            }
        }
        loadLookups()
    }, [])

    // Auto-fill date/time when entering exam creation step
    useEffect(() => {
        if (ownerStep === 'createExam') {
            if (!examDate) {
                setExamDate(new Date().toISOString().slice(0, 10))
            }
            if (!examTime) {
                const d = new Date()
                setExamTime(d.toTimeString().slice(0,5))
            }
            // ensure examDoctor is set (but remain hidden in UI)
            if (!examDoctor && doctors && doctors.length > 0) {
                setExamDoctor(doctors[0].name)
                setExamRoom(doctors[0].room || '')
            }
        }
    }, [ownerStep])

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
        setPetSpecies('')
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
    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!petName.trim() || !ownerName.trim()) return

        try {
            // Generate order number and date for quick check-in
            const orderNum = `PK${Date.now().toString().slice(-6)}`
            const currentDate = new Date().toISOString().slice(0,10)

            // Find existing owner or create new one
            let ownerId = null
            let foundOwner = owners.find(o => o.name === ownerName.trim() || o.phone === phoneNumber.trim())
            
            if (foundOwner) {
                ownerId = foundOwner.id
            } else if (isNewOwner && ownerSearchNotFound) {
                // Create new owner in backend if it doesn't exist
                try {
                    const createdOwner = await api.post('/owners', {
                        name: ownerName.trim(),
                        phone: phoneNumber.trim(),
                        email: ownerEmail.trim(),
                        address: ownerAddress.trim()
                    })
                    ownerId = createdOwner.id
                    setOwners(prev => [createdOwner, ...prev])
                } catch (err) {
                    console.error('Failed to create owner for quick check-in', err)
                    // If owner creation fails, still proceed with NULL ownerId
                }
            }

            // Find existing pet or create new one if owner exists
            let petId = null
            if (ownerId) {
                let foundPet = pets.find(p => p.ownerId === ownerId && p.name === petName.trim())
                if (foundPet) {
                    petId = foundPet.id
                } else {
                    // Create pet under owner if it doesn't exist
                    try {
                        const createdPet = await api.post('/pets', {
                            ownerId,
                            ownerName: ownerName.trim(),
                            name: petName.trim(),
                            species: petSpecies.trim() || '' // Quick check-in species
                        })
                        petId = createdPet.id
                        setPets(prev => [createdPet, ...prev])
                    } catch (err) {
                        console.error('Failed to create pet for quick check-in', err)
                        // If pet creation fails, continue with NULL petId
                    }
                }
            }

            const created = await api.post('/check-ins', {
                petName: petName.trim(),
                ownerName: ownerName.trim(),
                ownerId: ownerId,
                petId: petId,
                date: currentDate,
                time: formatCurrentTime(),
                status: 'checked-in',
                details: {
                    pet: petName.trim(),
                    owner: ownerName.trim(),
                    time: formatCurrentTime(),
                    date: currentDate,
                    species: petSpecies.trim() || '',
                    orderNum
                }
            })

            const mapped = {
                id: created.id,
                ownerId: created.ownerId,
                petId: created.petId,
                appointmentId: created.appointmentId,
                pet: created.petName,
                owner: created.ownerName,
                date: created.date || currentDate,
                time: created.time || formatCurrentTime(),
                status: created.status,
                orderNum: created.detailsJson ? (JSON.parse(created.detailsJson || '{}').orderNum || '') : orderNum,
                species: created.detailsJson ? (JSON.parse(created.detailsJson || '{}').species || '') : (petSpecies || ''),
                doctor: created.doctorName || '',
                reason: created.purpose || ''
            }
            setCheckIns(prev => [mapped, ...prev])
        } catch (err) {
            console.error('Failed to create check-in', err)
        }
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
        ;(async () => {
            try {
                const created = await api.post('/owners', {
                    name: ownerName.trim(),
                    phone: phoneNumber.trim(),
                    email: ownerEmail.trim(),
                    address: ownerAddress.trim()
                })
                setOwners(prev => [created, ...prev])
                setIsNewOwner(false)
                setOwnerSearchNotFound(false)
                setCurrentOwnerId(created.id)
                setOwnerName(created.name)
                setOwnerPhone(created.phone || phoneNumber.trim())
                setOwnerAddress(created.address || ownerAddress.trim())
                setOwnerStep('createPet')
            } catch (err) {
                console.error('Failed to create owner', err)
            }
        })()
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
        const payload = {
            ownerId,
            ownerName: ownerName.trim(),
            name: newPetName.trim(),
            species: newPetSpecies.trim(),
            breed: newPetBreed.trim(),
            age: newPetAge.trim(),
            gender: newPetGender
        }
        ;(async () => {
            try {
                const created = await api.post('/pets', payload)
                setPets(prev => [created, ...prev])
                setSelectedPetId(created.id)
            } catch (err) {
                console.error('Failed to create pet', err)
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
            }
        })()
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

    const handleAcceptExam = async (e) => {
        e.preventDefault()
        if (!selectedPetId || !ownerName.trim()) return

        const selectedPet = pets.find(p => p.id === selectedPetId)
        if (!selectedPet) return

        try {
            const details = {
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
                species: selectedPet.species || petSpecies.trim() || '',
                ownerAddress: ownerAddress
            }

            // Ensure owner exists in backend
            let ownerIdToUse = currentOwnerId
            if (!ownerIdToUse) {
                try {
                    const createdOwner = await api.post('/owners', { name: ownerName.trim(), phone: ownerPhone, email: ownerEmail, address: ownerAddress })
                    ownerIdToUse = createdOwner.id
                    setCurrentOwnerId(ownerIdToUse)
                    setOwners(prev => [createdOwner, ...prev])
                } catch (e) {
                    console.error('Failed to create owner before check-in', e)
                }
            }

            // Ensure pet exists in backend
            let petIdToUse = selectedPet.id
            if (!petIdToUse || typeof petIdToUse !== 'number' || petIdToUse < 1) {
                    try {
                    const createdPet = await api.post('/pets', { ownerId: ownerIdToUse, ownerName: ownerName.trim(), name: selectedPet.name, species: selectedPet.species || petSpecies || '' })
                    petIdToUse = createdPet.id
                    setPets(prev => [createdPet, ...prev])
                    setSelectedPetId(createdPet.id)
                } catch (e) {
                    console.error('Failed to create pet before check-in', e)
                }
            }

            const created = await api.post('/check-ins', {
                petId: petIdToUse,
                ownerId: ownerIdToUse,
                petName: selectedPet.name.trim(),
                ownerName: ownerName.trim(),
                doctorName: examDoctor,
                date: examDate,
                time: examTime,
                purpose: examPurpose,
                status: 'checked-in',
                details
            })

            // Prefer details returned by server (created.detailsJson) but fall back to local `details`
            let detailsObj = details
            try {
                if (created.detailsJson) {
                    detailsObj = JSON.parse(created.detailsJson || '{}')
                }
            } catch (e) {
                // keep fallback `details`
                detailsObj = details
            }

            // compute fallback orderNum locally when backend hasn't returned one yet
            let orderNumValue = created.orderNum || ''
            if (!orderNumValue) {
                const sameDayCount = checkIns.filter(c => (c.date || '') === (created.date || examDate)).length
                const seq = String(sameDayCount + 1).padStart(3, '0')
                orderNumValue = seq // display as 3-digit sequence like "001"
            }

            const mapped = {
                id: created.id,
                pet: created.petName,
                owner: created.ownerName,
                date: created.date || examDate,
                time: created.time || `${examTime}`,
                status: created.status,
                orderNum: orderNumValue,
                species: detailsObj.species || selectedPet.species || petSpecies || '',
                doctor: created.doctorName || examDoctor || detailsObj.doctor || '',
                reason: created.purpose || examPurpose || detailsObj.purpose || detailsObj.reason || '',
                purpose: detailsObj.purpose || created.purpose || examPurpose || detailsObj.reason || '',
                petGender: detailsObj.petGender || selectedPet.gender || '',
                petWeight: detailsObj.petWeight || petWeight || '',
                ownerPhone: detailsObj.ownerPhone || ownerPhone || '',
                ownerAddress: detailsObj.ownerAddress || ownerAddress || '',
                room: detailsObj.room || examRoom || ''
            }

            setCheckIns(prev => [mapped, ...prev])
            setSubmittedExam(mapped)
            // Auto-print after successful accept
            setTimeout(() => {
                handlePrintExam()
            }, 250)
        } catch (err) {
            console.error('Failed to create exam check-in', err)
        }
    }

    const handleAddPetFromExam = (e) => {
        e.preventDefault()
        if (!newPetName.trim() || !newPetSpecies.trim()) return
        const payload = {
            ownerId: currentOwnerId,
            ownerName: ownerName.trim(),
            name: newPetName.trim(),
            species: newPetSpecies.trim(),
            breed: newPetBreed.trim(),
            age: newPetAge.trim(),
            gender: newPetGender
        }
        ;(async () => {
            try {
                const created = await api.post('/pets', payload)
                setPets(prev => [created, ...prev])
                setSelectedPetId(created.id)
            } catch (err) {
                console.error('Failed to create pet', err)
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
            }
        })()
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
            const payload = {
                ownerId: currentOwnerId,
                ownerName: ownerName.trim(),
                name: newPetName.trim(),
                species: newPetSpecies.trim(),
                breed: newPetBreed.trim(),
                age: newPetAge.trim(),
                gender: newPetGender
            }
            ;(async () => {
                try {
                    const created = await api.post('/pets', payload)
                    setPets(prev => [created, ...prev])
                    setSelectedPetId(created.id)
                } catch (err) {
                    console.error('Failed to create pet', err)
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
                }
                // Chuyển sang bước khám bệnh
                setOwnerStep('createExam')
            })()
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
            <div><span class="label">Loài:</span> ${submittedExam.species || ''}</div>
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

    const openPaymentModal = async (checkIn) => {
        // Tìm hồ sơ bệnh án tương ứng đã được dược sĩ cấp phát để lấy danh sách thuốc + tiền thuốc
        let dispensedMedicines = []
        let medicinesCostTotal = 0
        try {
            const allRecords = await medicalRecordsService.getAllRecords()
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

    const handlePaymentConfirm = async (e) => {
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

        await api.post('/payments', {
            ownerId: paymentData.ownerId || null,
            petId: paymentData.petId || null,
            appointmentId: paymentData.appointmentId || null,
            amount: parseInt(paymentAmount),
            status: 'completed',
            method: 'cash',
            description: payment.reason || '',
            paidAt: new Date().toISOString()
        })

        try {
            await api.put(`/check-ins/${paymentData.id}`, { status: 'paid' })
            setCheckIns(prev => prev.map(c => c.id === paymentData.id ? { ...c, status: 'paid' } : c))
        } catch (e) {
            console.error('Failed to update check-in status to paid', e)
        }
        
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
                                                <select value={selectedPetId || ''} onChange={(e) => {
                                                    const id = parseInt(e.target.value)
                                                    setSelectedPetId(id)
                                                    const pet = pets.find(p => p.id === id)
                                                    setPetSpecies(pet ? (pet.species || '') : '')
                                                }} className="flex-1 border border-gray-300 rounded px-3 py-2">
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
                                                <div className="mb-3">
                                                    <label className="block text-sm text-gray-700 mb-1">Loài</label>
                                                    <input value={petSpecies} onChange={(e) => setPetSpecies(e.target.value)} placeholder="VD: Chó, Mèo" className="w-full border border-gray-300 rounded px-3 py-2" />
                                                </div>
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
                                                        <input type="text" disabled value={examDoctor} className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm" />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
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
                                        <div className="text-gray-600">Loài</div>
                                        <div className="font-semibold text-gray-900">{submittedExam.species || 'Chưa cập nhật'}</div>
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
