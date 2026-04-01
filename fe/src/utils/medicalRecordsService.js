// Service for managing medical records using localStorage
const STORAGE_KEY = 'medicalRecords'

export const medicalRecordsService = {
  // Get all medical records
  getAllRecords: () => {
    try {
      const records = localStorage.getItem(STORAGE_KEY)
      return records ? JSON.parse(records) : []
    } catch (error) {
      console.error('Error retrieving medical records:', error)
      return []
    }
  },

  // Get records by pet ID
  getRecordsByPetId: (petId) => {
    const allRecords = medicalRecordsService.getAllRecords()
    return allRecords.filter(record => record.petId === petId)
  },

  // Save a new medical record
  saveMedicalRecord: (recordData) => {
    try {
      const allRecords = medicalRecordsService.getAllRecords()
      
      // Create new record with unique ID and timestamp
      const newRecord = {
        id: Date.now(), // Simple unique ID using timestamp
        createdAt: new Date().toISOString(),
        ...recordData
      }
      
      allRecords.push(newRecord)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allRecords))
      
      return newRecord
    } catch (error) {
      console.error('Error saving medical record:', error)
      throw error
    }
  },

  // Update an existing medical record by ID
  updateRecord: (recordId, updates) => {
    try {
      const allRecords = medicalRecordsService.getAllRecords()
      const index = allRecords.findIndex(record => record.id === recordId)
      if (index === -1) {
        return null
      }

      const updatedRecord = { ...allRecords[index], ...updates }
      allRecords[index] = updatedRecord
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allRecords))

      return updatedRecord
    } catch (error) {
      console.error('Error updating medical record:', error)
      throw error
    }
  },

  // Delete a medical record
  deleteRecord: (recordId) => {
    try {
      const allRecords = medicalRecordsService.getAllRecords()
      const filtered = allRecords.filter(record => record.id !== recordId)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
      return true
    } catch (error) {
      console.error('Error deleting medical record:', error)
      throw error
    }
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
