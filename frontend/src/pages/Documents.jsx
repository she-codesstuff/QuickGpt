import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api'
import { useAppContext } from '../context/AppContext'

const Documents = () => {
  const { authHeader } = useAppContext()
  const [documents, setDocuments] = useState([])
  const [uploading, setUploading] = useState(false)

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get('/api/documents/list', authHeader())
      setDocuments(data)
    } catch (err) {
      toast.error('Failed to load documents')
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  const onUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    setUploading(true)
    try {
      await api.post('/api/documents/upload', formData, {
        headers: { ...authHeader().headers, 'Content-Type': 'multipart/form-data' },
      })
      toast.success('Document processed and indexed')
      fetchDocuments()
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <h2 className="text-xl font-semibold mb-4">My Documents</h2>
      <label className="inline-block bg-purple-700 hover:bg-purple-800 px-4 py-2 rounded cursor-pointer mb-6">
        {uploading ? 'Processing...' : 'Upload PDF or text file'}
        <input type="file" accept=".pdf,.txt,.md" onChange={onUpload} className="hidden" disabled={uploading} />
      </label>

      <div className="space-y-2">
        {documents.length === 0 && (
          <p className="text-gray-500">
            No documents uploaded yet. Upload one, then start a RAG chat to ask questions about it.
          </p>
        )}
        {documents.map((doc) => (
          <div key={doc.id} className="bg-gray-800 p-3 rounded flex justify-between">
            <span>{doc.filename}</span>
            <span className="text-gray-500 text-sm">{doc.chunk_count} chunks</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Documents
