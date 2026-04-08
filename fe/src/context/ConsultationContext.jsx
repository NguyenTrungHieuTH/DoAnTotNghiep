import React, { createContext, useContext, useState, useEffect } from 'react'

const ConsultationContext = createContext(null)

export const ConsultationProvider = ({ children }) => {
    // Khởi tạo từ localStorage để đảm bảo dữ liệu không bị mất khi refresh
    const [consultation, setConsultation] = useState(() => {
        try {
            const saved = localStorage.getItem('consultation_state')
            return saved ? JSON.parse(saved) : null
        } catch (e) {
            console.error('Failed to load consultation state from localStorage', e)
            return null
        }
    })

    // Đồng bộ state vào localStorage mỗi khi thay đổi
    useEffect(() => {
        if (consultation) {
            try {
                localStorage.setItem('consultation_state', JSON.stringify(consultation))
            } catch (e) {
                console.error('Failed to save consultation state to localStorage', e)
            }
        }
    }, [consultation])

    const resetConsultation = () => {
        setConsultation(null)
        localStorage.removeItem('consultation_state')
    }

    return (
        <ConsultationContext.Provider value={{ consultation, setConsultation, resetConsultation }}>
            {children}
        </ConsultationContext.Provider>
    )
}

export const useConsultation = () => {
    const ctx = useContext(ConsultationContext)
    if (!ctx) throw new Error('useConsultation must be used within ConsultationProvider')
    return ctx
}

export default ConsultationContext
