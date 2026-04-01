import React, { useMemo, useState } from 'react'
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom'
import { Save, Plus, Check } from 'lucide-react'
import { medicalRecordsService } from '../../utils/medicalRecordsService'

const DoctorConsultation = () => {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const location = useLocation()
    const [isSaving, setIsSaving] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')

    const stateAppointment = location.state && location.state.appointment
    const appointmentId = (stateAppointment && stateAppointment.id) || searchParams.get('appointmentId')

    // Determine service type / purpose selected at reception
    const rawPurpose = stateAppointment?.purpose || searchParams.get('serviceType') || 'khám-bệnh'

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

    // Prefill patient info if available
    const [patient, setPatient] = useState(stateAppointment ? {
        petName: stateAppointment.petName,
        owner: stateAppointment.owner,
        number: stateAppointment.number
    } : { petName: '', owner: '', number: '' })

    // Vitals and clinical fields (trường hợp khám bệnh thông thường)
    const [vitals, setVitals] = useState({ weight: '', temperature: '', pulse: '', respiration: '' })
    const [symptoms, setSymptoms] = useState('')
    const [diagnosis, setDiagnosis] = useState('')
    const [treatmentPlan, setTreatmentPlan] = useState('')

    // Prescriptions as objects
    const [prescriptions, setPrescriptions] = useState([])
    const [newRx, setNewRx] = useState({ name: '', dosage: '', quantity: '' })

    // Hẹn tái khám (dùng cho khám bệnh & tiêm)
    const [hasFollowUp, setHasFollowUp] = useState(false)
    const [followUpDate, setFollowUpDate] = useState('')
    const [followUpTime, setFollowUpTime] = useState('')
    const [followUpNote, setFollowUpNote] = useState('')

    // Trường hợp tiêm / chích ngừa
    const [vaccinationWeight, setVaccinationWeight] = useState('')
    const [injectionInfo, setInjectionInfo] = useState({ type: '', purpose: '', doseNumber: '' })
    const [preInjectionCheck, setPreInjectionCheck] = useState({ condition: '', temperature: '', note: '', weight: '' })
    const [injectionPerform, setInjectionPerform] = useState({ dosage: '', route: '', site: '' })
    const [postInjection, setPostInjection] = useState({ reaction: '', advice: '' })

    // Trường hợp grooming
    const [groomingRequest, setGroomingRequest] = useState('')
    const [groomingCondition, setGroomingCondition] = useState('')
    const [groomingPerformed, setGroomingPerformed] = useState('')

    const addPrescription = () => {
        if (!newRx.name) return
        setPrescriptions(prev => [...prev, newRx])
        setNewRx({ name: '', dosage: '', quantity: '' })
    }

    const completeConsultation = async () => {
        // Validate required fields theo từng loại dịch vụ
        if (serviceMode === 'exam' && !diagnosis.trim()) {
            alert('Vui lòng nhập chẩn đoán cho ca khám bệnh')
            return
        }

        try {
            setIsSaving(true)
            
            // Prepare medical record data
            const medicalRecord = {
                appointmentId: appointmentId,
                patient: patient,
                service: {
                    rawPurpose,
                    mode: serviceMode,
                    label: serviceLabel
                },
                vitals: vitals,
                symptoms: symptoms,
                diagnosis: diagnosis,
                treatmentPlan: treatmentPlan,
                prescriptions: prescriptions,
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
                } : null,
                petId: stateAppointment?.id || 'unknown',
                status: 'completed',
                // Pharmacy workflow fields
                pharmacistFulfilled: false,
                pharmacistFulfilledAt: null
            }

            // Save to medical records
            const savedRecord = medicalRecordsService.saveMedicalRecord(medicalRecord)
            
            // Show success message
            setSuccessMessage('✓ Hồ sơ bệnh án đã được lưu thành công')
            
            // Navigate back after a short delay
            setTimeout(() => {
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
