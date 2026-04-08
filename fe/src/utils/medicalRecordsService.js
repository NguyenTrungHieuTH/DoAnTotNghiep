import { api } from './apiClient'

export const medicalRecordsService = {
  getAllRecords: async () => {
    return api.get('/medical-records')
  },

  getRecordsByPetId: async (petId) => {
    return api.get(`/medical-records?petId=${petId}`)
  },

  saveMedicalRecord: async (recordData) => {
    return api.post('/medical-records', recordData)
  },

  updateRecord: async (recordId, updates) => {
    return api.put(`/medical-records/${recordId}`, updates)
  },

  deleteRecord: async (recordId) => {
    return api.delete(`/medical-records/${recordId}`)
  },

  // Format date for display
  formatDate: (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}
