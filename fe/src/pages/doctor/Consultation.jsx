import React, { useMemo, useState, useEffect } from 'react'
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom'
import { Save, Plus, Check } from 'lucide-react'
import { medicalRecordsService } from '../../utils/medicalRecordsService'
import { api } from '../../utils/apiClient'
import { useConsultation } from '../../context/ConsultationContext'

const DoctorConsultation = () => {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const location = useLocation()
    const [isSaving, setIsSaving] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')

    const stateAppointment = location.state && location.state.appointment
    const { consultation, setConsultation, resetConsultation } = useConsultation()
    const appointmentId = (stateAppointment && stateAppointment.id) || searchParams.get('appointmentId')

    // Determine service type / purpose selected at reception
    // Start with stateAppointment.purpose if available (fresh navigation)
    // Otherwise fallback to consultation.form.rawPurpose (remount case)
    const initialRawPurpose = stateAppointment?.purpose || (consultation?.form?.rawPurpose) || searchParams.get('serviceType') || 'khám-bệnh'
    const [rawPurpose, setRawPurposeState] = useState(initialRawPurpose)
    
    // Restore rawPurpose from localStorage if remounting (stateAppointment is null but storageKey exists)
    const storageKey = appointmentId ? `consultation_${appointmentId}` : null
    useEffect(() => {
        if (!storageKey || stateAppointment) return // Only restore if remount (no stateAppointment)
        try {
            const saved = localStorage.getItem(storageKey)
            if (saved) {
                const parsed = JSON.parse(saved)
                if (parsed.rawPurpose) {
                    setRawPurposeState(parsed.rawPurpose)
                }
            }
        } catch (e) {
            console.error('Failed to restore rawPurpose from localStorage', e)
        }
    }, [storageKey, stateAppointment])

    const serviceMode = useMemo(() => {
        const p = (rawPurpose || '').toLowerCase()
        if (p.includes('chích') || p.includes('tiêm') || p.includes('vaccine') || p === 'chích-ngừa') return 'vaccination'
        if (p.includes('tắm') || p.includes('groom') || p === 'tắm-làm-đẹp') return 'grooming'
        return 'exam'
    }, [rawPurpose])

    const serviceLabel = useMemo(() => {
        if (serviceMode === 'vaccination') return 'Tiêm / Chích ngừa'
        if (serviceMode === 'grooming') return 'Tắm / Grooming'
        return 'Khám bệnh'
    }, [serviceMode])

    // Helper function để lấy dữ liệu từ context
    const getFormData = () => consultation?.form || {}
    
    // Prefill patient info if available
    const [patient, setPatient] = useState(() => {
        if (stateAppointment) return { petName: stateAppointment.petName, owner: stateAppointment.owner, number: stateAppointment.number }
        const form = getFormData()
        if (form.patient) return form.patient
        return { petName: '', owner: '', number: '' }
    })

    // Vitals and clinical fields (trường hợp khám bệnh thông thường)
    const [vitals, setVitals] = useState(() => {
        const form = getFormData()
        return form.vitals || { weight: '', temperature: '', pulse: '', respiration: '' }
    })
    const [symptoms, setSymptoms] = useState(() => {
        const form = getFormData()
        return form.symptoms || ''
    })
    const [diagnosis, setDiagnosis] = useState(() => {
        const form = getFormData()
        return form.diagnosis || ''
    })
    const [treatmentPlan, setTreatmentPlan] = useState(() => {
        const form = getFormData()
        return form.treatmentPlan || ''
    })

    // Prescriptions as objects
    const [prescriptions, setPrescriptions] = useState(() => {
        const form = getFormData()
        return form.prescriptions || []
    })
    const [newRx, setNewRx] = useState(() => {
        const form = getFormData()
        return form.newRx || { name: '', dosage: '', quantity: '' }
    })

    // Hẹn tái khám (dùng cho khám bệnh & tiêm)
    const [hasFollowUp, setHasFollowUp] = useState(() => {
        const form = getFormData()
        return form.hasFollowUp || false
    })
    const [followUpDate, setFollowUpDate] = useState(() => {
        const form = getFormData()
        return form.followUpDate || ''
    })
    const [followUpTime, setFollowUpTime] = useState(() => {
        const form = getFormData()
        return form.followUpTime || ''
    })
    const [followUpNote, setFollowUpNote] = useState(() => {
        const form = getFormData()
        return form.followUpNote || ''
    })

    // Trường hợp tiêm / chích ngừa
    const [vaccinationWeight, setVaccinationWeight] = useState(() => {
        const form = getFormData()
        return form.vaccinationWeight || ''
    })
    const [injectionInfo, setInjectionInfo] = useState(() => {
        const form = getFormData()
        return form.injectionInfo || { type: '', purpose: '', doseNumber: '' }
    })
    const [preInjectionCheck, setPreInjectionCheck] = useState(() => {
        const form = getFormData()
        return form.preInjectionCheck || { condition: '', temperature: '', note: '', weight: '' }
    })
    const [injectionPerform, setInjectionPerform] = useState(() => {
        const form = getFormData()
        return form.injectionPerform || { dosage: '', route: '', site: '' }
    })
    const [postInjection, setPostInjection] = useState(() => {
        const form = getFormData()
        return form.postInjection || { reaction: '', advice: '' }
    })

    // Trường hợp grooming
    const [groomingRequest, setGroomingRequest] = useState(() => {
        const form = getFormData()
        return form.groomingRequest || ''
    })
    const [groomingCondition, setGroomingCondition] = useState(() => {
        const form = getFormData()
        return form.groomingCondition || ''
    })
    const [groomingPerformed, setGroomingPerformed] = useState(() => {
        const form = getFormData()
        return form.groomingPerformed || ''
    })

    const addPrescription = () => {
        if (!newRx.name) return
        setPrescriptions(prev => [...prev, newRx])
        setNewRx({ name: '', dosage: '', quantity: '' })
    }

    // Effect để restore state từ context nếu component remount
    useEffect(() => {
        if (consultation?.form && !stateAppointment) {
            // Chỉ restore nếu không phải từ appointment mới
            const form = consultation.form
            if (form.patient) setPatient(form.patient)
            if (form.vitals) setVitals(form.vitals)
            if (form.symptoms) setSymptoms(form.symptoms)
            if (form.diagnosis) setDiagnosis(form.diagnosis)
            if (form.treatmentPlan) setTreatmentPlan(form.treatmentPlan)
            if (form.prescriptions) setPrescriptions(form.prescriptions)
            if (form.newRx) setNewRx(form.newRx)
            if (form.hasFollowUp !== undefined) setHasFollowUp(form.hasFollowUp)
            if (form.followUpDate) setFollowUpDate(form.followUpDate)
            if (form.followUpTime) setFollowUpTime(form.followUpTime)
            if (form.followUpNote) setFollowUpNote(form.followUpNote)
            if (form.vaccinationWeight) setVaccinationWeight(form.vaccinationWeight)
            if (form.injectionInfo) setInjectionInfo(form.injectionInfo)
            if (form.preInjectionCheck) setPreInjectionCheck(form.preInjectionCheck)
            if (form.injectionPerform) setInjectionPerform(form.injectionPerform)
            if (form.postInjection) setPostInjection(form.postInjection)
            if (form.groomingRequest) setGroomingRequest(form.groomingRequest)
            if (form.groomingCondition) setGroomingCondition(form.groomingCondition)
            if (form.groomingPerformed) setGroomingPerformed(form.groomingPerformed)
            if (form.rawPurpose) setRawPurposeState(form.rawPurpose)  // ✅ Restore rawPurpose
        }
    }, []) // Chỉ chạy một lần khi mount

    // Nếu có appointmentId, cố load state cục bộ dành cho appointment đó (trong trường hợp provider/LS không chứa)
    useEffect(() => {
        if (!storageKey) return
        try {
            const saved = localStorage.getItem(storageKey)
            if (saved) {
                const form = JSON.parse(saved)
                if (form.patient) setPatient(form.patient)
                if (form.vitals) setVitals(form.vitals)
                if (form.symptoms) setSymptoms(form.symptoms)
                if (form.diagnosis) setDiagnosis(form.diagnosis)
                if (form.treatmentPlan) setTreatmentPlan(form.treatmentPlan)
                if (form.prescriptions) setPrescriptions(form.prescriptions)
                if (form.newRx) setNewRx(form.newRx)
                if (form.hasFollowUp !== undefined) setHasFollowUp(form.hasFollowUp)
                if (form.followUpDate) setFollowUpDate(form.followUpDate)
                if (form.followUpTime) setFollowUpTime(form.followUpTime)
                if (form.followUpNote) setFollowUpNote(form.followUpNote)
                if (form.vaccinationWeight) setVaccinationWeight(form.vaccinationWeight)
                if (form.injectionInfo) setInjectionInfo(form.injectionInfo)
                if (form.preInjectionCheck) setPreInjectionCheck(form.preInjectionCheck)
                if (form.injectionPerform) setInjectionPerform(form.injectionPerform)
                if (form.postInjection) setPostInjection(form.postInjection)
                if (form.groomingRequest) setGroomingRequest(form.groomingRequest)
                if (form.groomingCondition) setGroomingCondition(form.groomingCondition)
                if (form.groomingPerformed) setGroomingPerformed(form.groomingPerformed)
                if (form.rawPurpose) setRawPurposeState(form.rawPurpose)  // ✅ Restore rawPurpose from localStorage
            }
        } catch (e) {
            console.error('Failed to parse consultation from storageKey', storageKey, e)
        }
    }, [storageKey])

    // Persist per-appointment draft in localStorage so different patients don't overwrite each other
    useEffect(() => {
        if (!storageKey) return
        const form = {
            patient,
            vitals,
            symptoms,
            diagnosis,
            treatmentPlan,
            prescriptions,
            newRx,
            hasFollowUp,
            followUpDate,
            followUpTime,
            followUpNote,
            vaccinationWeight,
            injectionInfo,
            preInjectionCheck,
            injectionPerform,
            postInjection,
            groomingRequest,
            groomingCondition,
            groomingPerformed,
            rawPurpose  // ✅ Add rawPurpose to localStorage save
        }
        try {
            localStorage.setItem(storageKey, JSON.stringify(form))
        } catch (e) {
            console.error('Failed to save per-appointment consultation to localStorage', e)
        }
    }, [storageKey, patient, vitals, symptoms, diagnosis, treatmentPlan, prescriptions, newRx, hasFollowUp, followUpDate, followUpTime, followUpNote, vaccinationWeight, injectionInfo, preInjectionCheck, injectionPerform, postInjection, groomingRequest, groomingCondition, groomingPerformed, rawPurpose])

    // Sync local form state into consultation context so it survives unmount/remount
    useEffect(() => {
        const form = {
            patient,
            vitals,
            symptoms,
            diagnosis,
            treatmentPlan,
            prescriptions,
            newRx,
            hasFollowUp,
            followUpDate,
            followUpTime,
            followUpNote,
            vaccinationWeight,
            injectionInfo,
            preInjectionCheck,
            injectionPerform,
            postInjection,
            groomingRequest,
            groomingCondition,
            groomingPerformed,
            rawPurpose  // ✅ Add rawPurpose to form
        }

        if (setConsultation) {
            setConsultation(prev => ({
                appointment: (stateAppointment && { ...stateAppointment }) || (prev && prev.appointment) || null,
                form
            }))
        }
    }, [
        patient, vitals, symptoms, diagnosis, treatmentPlan, prescriptions, newRx, 
        hasFollowUp, followUpDate, followUpTime, followUpNote, 
        vaccinationWeight, injectionInfo, preInjectionCheck, injectionPerform, postInjection, 
        groomingRequest, groomingCondition, groomingPerformed,
        rawPurpose,  // ✅ Add rawPurpose to dependencies
        stateAppointment, setConsultation
    ])

    const completeConsultation = async () => {
        // Validate required fields theo từng loại dịch vụ
        if (serviceMode === 'exam' && !diagnosis.trim()) {
            alert('Vui lòng nhập chẩn đoán cho ca khám bệnh')
            return
        }

        try {
            setIsSaving(true)
            
            // Prepare medical record data with complete information from appointment
            const medicalRecord = {
                petId: stateAppointment?.petId || null,
                ownerId: stateAppointment?.ownerId || null,
                doctorId: stateAppointment?.doctorId || null,
                symptoms: symptoms,
                diagnosis: diagnosis,
                treatmentPlan: treatmentPlan,
                vitals: vitals,
                prescriptions: prescriptions,
                pharmacistFulfilled: false,
                pharmacistFulfilledAt: null,
                appointmentId: appointmentId,
                patient: patient,
                service: {
                    rawPurpose,
                    mode: serviceMode,
                    label: serviceLabel
                },
                followUp: hasFollowUp ? {
                    date: followUpDate,
                    time: followUpTime,
                    note: followUpNote
                } : null,
                vaccination: serviceMode === 'vaccination' ? {
                    vaccinationWeight,
                    injectionInfo,
                    preInjectionCheck,
                    injectionPerform,
                    postInjection
                } : null,
                grooming: serviceMode === 'grooming' ? {
                    request: groomingRequest,
                    condition: groomingCondition,
                    performed: groomingPerformed
                } : null
            }

            await medicalRecordsService.saveMedicalRecord(medicalRecord)

            // Đánh dấu lượt check-in (nếu có) đã khám xong để chuyển sang bước thanh toán
            if (appointmentId) {
                try {
                    await api.put(`/check-ins/${appointmentId}`, { status: 'completed' })
                } catch (e) {
                    console.error('Failed to mark check-in as completed', e)
                }
            }

            // Show success message
            setSuccessMessage('✓ Hồ sơ bệnh án đã được lưu thành công')
            
            // clear persisted consultation state and navigate back after a short delay
            setTimeout(() => {
                resetConsultation && resetConsultation()
                navigate('/doctor/waiting-room')
            }, 1500)
        } catch (error) {
            console.error('Error saving medical record:', error)
            alert('Lỗi khi lưu hồ sơ bệnh án. Vui lòng thử lại.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Khám bệnh</h1>
                <p className="text-slate-500 mt-1">Mã lịch hẹn: {appointmentId || '—'}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Cột trái: thông tin thú và dịch vụ */}
                <div className="md:col-span-1 space-y-4">
                    <div className="panel p-4">
                        <h2 className="font-semibold mb-2">Thông tin thú nuôi</h2>
                        <p><strong>Thú nuôi:</strong> {patient.petName || '—'}</p>
                        <p><strong>Chủ:</strong> {patient.owner || '—'}</p>
                        <p><strong>Số thứ tự:</strong> {patient.number || '—'}</p>
                    </div>

                    <div className="panel p-4">
                        <h2 className="font-semibold mb-2">Dịch vụ</h2>
                        <p className="text-sm text-gray-700">
                            <strong>Dịch vụ đã chọn:</strong> {serviceLabel}
                        </p>
                    </div>
                </div>

                {/* Cột phải: mỗi loại dịch vụ có form riêng */}
                <div className="md:col-span-2 space-y-4">
                    {/* Trường hợp 1: Khám bệnh */}
                    {serviceMode === 'exam' && (
                        <div className="panel p-4">
                            <h2 className="font-semibold mb-3">Khám lâm sàng</h2>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Cân nặng (kg)</label>
                                    <input
                                        value={vitals.weight}
                                        onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                                        className="mt-1 p-2 border rounded w-full"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Nhiệt độ (°C)</label>
                                    <input
                                        value={vitals.temperature}
                                        onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
                                        className="mt-1 p-2 border rounded w-full"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Mạch (bpm)</label>
                                    <input
                                        value={vitals.pulse}
                                        onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                                        className="mt-1 p-2 border rounded w-full"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Hô hấp (rpm)</label>
                                    <input
                                        value={vitals.respiration}
                                        onChange={(e) => setVitals({ ...vitals, respiration: e.target.value })}
                                        className="mt-1 p-2 border rounded w-full"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700">Triệu chứng</label>
                                <textarea
                                    value={symptoms}
                                    onChange={(e) => setSymptoms(e.target.value)}
                                    className="w-full mt-1 p-3 border rounded h-24"
                                />
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700">Chẩn đoán</label>
                                <input
                                    value={diagnosis}
                                    onChange={(e) => setDiagnosis(e.target.value)}
                                    className="w-full mt-1 p-2 border rounded"
                                />
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700">Kế hoạch điều trị</label>
                                <textarea
                                    value={treatmentPlan}
                                    onChange={(e) => setTreatmentPlan(e.target.value)}
                                    className="w-full mt-1 p-3 border rounded h-20"
                                />
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700">Đơn thuốc</label>
                                <div className="grid grid-cols-3 gap-2 mt-2">
                                    <input
                                        placeholder="Thuốc"
                                        value={newRx.name}
                                        onChange={(e) => setNewRx({ ...newRx, name: e.target.value })}
                                        className="p-2 border rounded"
                                    />
                                    <input
                                        placeholder="Liều lượng"
                                        value={newRx.dosage}
                                        onChange={(e) => setNewRx({ ...newRx, dosage: e.target.value })}
                                        className="p-2 border rounded"
                                    />
                                    <input
                                        placeholder="Số lượng"
                                        value={newRx.quantity}
                                        onChange={(e) => setNewRx({ ...newRx, quantity: e.target.value })}
                                        className="p-2 border rounded"
                                    />
                                </div>
                                <div className="mt-2 flex items-center space-x-2">
                                    <button
                                        type="button"
                                        onClick={addPrescription}
                                        className="inline-flex items-center px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                                    >
                                        <Plus size={14} className="mr-2" /> Thêm thuốc
                                    </button>
                                </div>

                                <ul className="mt-3 list-disc list-inside text-sm text-gray-700">
                                    {prescriptions.map((p, idx) => (
                                        <li key={idx}>{p.name} — {p.dosage} — {p.quantity}</li>
                                    ))}
                                    {prescriptions.length === 0 && <li className="text-gray-400">Chưa có thuốc nào</li>}
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Trường hợp 2: Đến tiêm */}
                    {serviceMode === 'vaccination' && (
                        <div className="panel p-4 space-y-4">
                            <h2 className="font-semibold mb-1">Tiêm / Chích ngừa</h2>

                            {/* Cân nặng */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Cân nặng (kg)</label>
                                <input
                                    value={vaccinationWeight}
                                    onChange={(e) => {
                                        setVaccinationWeight(e.target.value)
                                        setPreInjectionCheck({ ...preInjectionCheck, weight: e.target.value })
                                    }}
                                    className="mt-1 p-2 border rounded w-full"
                                />
                            </div>

                            {/* Thông tin tiêm */}
                            <div className="space-y-2">
                                <h3 className="font-semibold text-sm text-gray-800">Thông tin tiêm</h3>
                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Loại tiêm</label>
                                        <input
                                            value={injectionInfo.type}
                                            onChange={(e) => setInjectionInfo({ ...injectionInfo, type: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                            placeholder="VD: Vaccine 5 trong 1"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Mục đích</label>
                                        <input
                                            value={injectionInfo.purpose}
                                            onChange={(e) => setInjectionInfo({ ...injectionInfo, purpose: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Mũi thứ</label>
                                        <input
                                            value={injectionInfo.doseNumber}
                                            onChange={(e) => setInjectionInfo({ ...injectionInfo, doseNumber: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                            placeholder="VD: 1/3, nhắc lại..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Kiểm tra trước tiêm */}
                            <div className="border-t pt-4 space-y-3">
                                <h3 className="font-semibold text-sm text-gray-800">Kiểm tra trước tiêm</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tình trạng</label>
                                        <textarea
                                            value={preInjectionCheck.condition}
                                            onChange={(e) => setPreInjectionCheck({ ...preInjectionCheck, condition: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full h-20"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Ghi chú</label>
                                        <textarea
                                            value={preInjectionCheck.note}
                                            onChange={(e) => setPreInjectionCheck({ ...preInjectionCheck, note: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full h-20"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Nhiệt độ (°C)</label>
                                        <input
                                            value={preInjectionCheck.temperature}
                                            onChange={(e) => setPreInjectionCheck({ ...preInjectionCheck, temperature: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Cân nặng ghi nhận (kg)</label>
                                        <input
                                            value={preInjectionCheck.weight}
                                            onChange={(e) => setPreInjectionCheck({ ...preInjectionCheck, weight: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Thực hiện tiêm */}
                            <div className="border-t pt-4 space-y-3">
                                <h3 className="font-semibold text-sm text-gray-800">Thực hiện tiêm</h3>
                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Liều lượng</label>
                                        <input
                                            value={injectionPerform.dosage}
                                            onChange={(e) => setInjectionPerform({ ...injectionPerform, dosage: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Đường tiêm</label>
                                        <input
                                            value={injectionPerform.route}
                                            onChange={(e) => setInjectionPerform({ ...injectionPerform, route: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                            placeholder="VD: Dưới da, bắp..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Vị trí</label>
                                        <input
                                            value={injectionPerform.site}
                                            onChange={(e) => setInjectionPerform({ ...injectionPerform, site: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Sau tiêm */}
                            <div className="border-t pt-4 space-y-3">
                                <h3 className="font-semibold text-sm text-gray-800">Sau tiêm</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Phản ứng</label>
                                        <textarea
                                            value={postInjection.reaction}
                                            onChange={(e) => setPostInjection({ ...postInjection, reaction: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full h-20"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Dặn dò</label>
                                        <textarea
                                            value={postInjection.advice}
                                            onChange={(e) => setPostInjection({ ...postInjection, advice: e.target.value })}
                                            className="mt-1 p-2 border rounded w-full h-20"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Trường hợp 3: Grooming */}
                    {serviceMode === 'grooming' && (
                        <div className="panel p-4 space-y-3">
                            <h2 className="font-semibold mb-1">Grooming / Tắm làm đẹp</h2>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Yêu cầu của khách</label>
                                <textarea
                                    value={groomingRequest}
                                    onChange={(e) => setGroomingRequest(e.target.value)}
                                    className="w-full mt-1 p-2 border rounded h-20"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Tình trạng</label>
                                <textarea
                                    value={groomingCondition}
                                    onChange={(e) => setGroomingCondition(e.target.value)}
                                    className="w-full mt-1 p-2 border rounded h-20"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Thực hiện</label>
                                <textarea
                                    value={groomingPerformed}
                                    onChange={(e) => setGroomingPerformed(e.target.value)}
                                    className="w-full mt-1 p-2 border rounded h-24"
                                    placeholder="Mô tả các bước grooming đã thực hiện"
                                />
                            </div>
                        </div>
                    )}

                    {/* Hẹn tái khám: dùng cho khám bệnh & tiêm */}
                    {(serviceMode === 'exam' || serviceMode === 'vaccination') && (
                        <div className="panel p-4">
                            <h2 className="font-semibold mb-3">Hẹn tái khám</h2>
                            <div className="flex items-center space-x-2 mb-3">
                                <input
                                    id="followup-toggle"
                                    type="checkbox"
                                    checked={hasFollowUp}
                                    onChange={(e) => setHasFollowUp(e.target.checked)}
                                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                />
                                <label htmlFor="followup-toggle" className="text-sm text-gray-700">
                                    Có hẹn tái khám
                                </label>
                            </div>

                            {hasFollowUp && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Ngày tái khám</label>
                                        <input
                                            type="date"
                                            value={followUpDate}
                                            onChange={(e) => setFollowUpDate(e.target.value)}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Giờ tái khám</label>
                                        <input
                                            type="time"
                                            value={followUpTime}
                                            onChange={(e) => setFollowUpTime(e.target.value)}
                                            className="mt-1 p-2 border rounded w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Ghi chú</label>
                                        <textarea
                                            value={followUpNote}
                                            onChange={(e) => setFollowUpNote(e.target.value)}
                                            className="mt-1 p-2 border rounded w-full h-20"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex space-x-3">
                        <button
                            onClick={completeConsultation}
                            disabled={isSaving}
                            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save size={14} className="mr-2" />
                            {isSaving ? 'Đang lưu...' : 'Hoàn tất & Lưu'}
                        </button>
                        {successMessage && (
                            <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded text-sm">
                                <Check size={14} className="mr-2" /> {successMessage}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DoctorConsultation
