import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api'
import { useAppContext } from '../context/AppContext'
import Message from './Message'

const ChatBox = () => {
  const { selectedChat, authHeader, fetchChats, setUser } = useAppContext()
  const [messages, setMessages] = useState([])
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    setMessages(selectedChat?.messages || [])
  }, [selectedChat])

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!selectedChat) {
      toast.error('Select or create a chat first')
      return
    }
    const promptCopy = prompt
    setPrompt('')
    setLoading(true)
    setMessages((prev) => [...prev, { role: 'user', content: promptCopy }])

    try {
      const { data } = await api.post(
        '/api/chat/message',
        { chat_id: selectedChat.id, prompt: promptCopy },
        authHeader()
      )
      setMessages((prev) => [...prev, data])
      setUser((prev) => ({ ...prev, credits: prev.credits - (selectedChat.mode === 'rag' ? 2 : 1) }))
      fetchChats()
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Something went wrong')
      setPrompt(promptCopy)
    } finally {
      setLoading(false)
    }
  }

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Select a chat or create a new one to get started.
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col p-6">
      <div className="mb-3 text-xs text-gray-500">
        Mode: {selectedChat.mode === 'rag' ? 'RAG (answers grounded in your uploaded documents)' : 'General chat'}
      </div>
      <div ref={containerRef} className="flex-1 overflow-y-auto mb-4">
        {messages.length === 0 && <p className="text-gray-500">Ask me anything.</p>}
        {messages.map((m, i) => (
          <Message key={i} message={m} />
        ))}
        {loading && <div className="text-gray-500 text-sm">Thinking...</div>}
      </div>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Type your prompt here"
          required
          className="flex-1 p-3 rounded bg-gray-800 outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-purple-700 hover:bg-purple-800 px-4 rounded disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatBox
