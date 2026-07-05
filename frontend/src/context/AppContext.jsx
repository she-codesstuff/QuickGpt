import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api'

const AppContext = createContext()

export const AppContextProvider = ({ children }) => {
  const navigate = useNavigate()
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [user, setUser] = useState(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [chats, setChats] = useState([])
  const [selectedChat, setSelectedChat] = useState(null)

  const authHeader = () => ({ headers: { Authorization: `Bearer ${token}` } })

  const fetchUser = async () => {
    try {
      const { data } = await api.get('/api/auth/me', authHeader())
      setUser(data)
    } catch (err) {
      toast.error('Session expired, please log in again')
      logout()
    } finally {
      setLoadingUser(false)
    }
  }

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/api/chat/list', authHeader())
      setChats(data)
      if (data.length > 0 && !selectedChat) setSelectedChat(data[0])
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to load chats')
    }
  }

  const createNewChat = async (mode = 'chat') => {
    try {
      const { data } = await api.post('/api/chat/create', { mode }, authHeader())
      await fetchChats()
      setSelectedChat(data)
      navigate('/')
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to create chat')
    }
  }

  const deleteChat = async (chatId) => {
    try {
      await api.delete(`/api/chat/${chatId}`, authHeader())
      setChats((prev) => prev.filter((c) => c.id !== chatId))
      if (selectedChat?.id === chatId) setSelectedChat(null)
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to delete chat')
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setChats([])
    setSelectedChat(null)
  }

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
      fetchUser()
    } else {
      setLoadingUser(false)
    }
  }, [token])

  useEffect(() => {
    if (user) fetchChats()
  }, [user])

  const value = {
    navigate,
    token,
    setToken,
    user,
    setUser,
    loadingUser,
    chats,
    setChats,
    selectedChat,
    setSelectedChat,
    fetchChats,
    createNewChat,
    deleteChat,
    logout,
    authHeader,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useAppContext = () => useContext(AppContext)
