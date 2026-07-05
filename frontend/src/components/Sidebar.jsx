import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const Sidebar = () => {
  const navigate = useNavigate()
  const { chats, selectedChat, setSelectedChat, createNewChat, deleteChat, user, logout } = useAppContext()
  const [search, setSearch] = useState('')

  const filteredChats = chats.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="w-72 h-full bg-gray-950 border-r border-gray-800 flex flex-col p-4">
      <h1 className="text-lg font-bold mb-4">QuickGPT RAG</h1>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => createNewChat('chat')}
          className="flex-1 bg-purple-700 hover:bg-purple-800 rounded py-2 text-sm"
        >
          + New Chat
        </button>
        <button
          onClick={() => createNewChat('rag')}
          className="flex-1 bg-gray-800 hover:bg-gray-700 rounded py-2 text-sm"
        >
          + RAG Chat
        </button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search chats"
        className="w-full p-2 mb-3 rounded bg-gray-800 text-sm outline-none"
      />

      <div className="flex-1 overflow-y-auto space-y-1">
        {filteredChats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => {
              setSelectedChat(chat)
              navigate('/')
            }}
            className={`group flex justify-between items-center p-2 rounded cursor-pointer ${
              selectedChat?.id === chat.id ? 'bg-gray-800' : 'hover:bg-gray-900'
            }`}
          >
            <div>
              <p className="text-sm truncate w-40">{chat.name}</p>
              <p className="text-xs text-gray-500">{chat.mode === 'rag' ? 'RAG' : 'Chat'}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (confirm('Delete this chat?')) deleteChat(chat.id)
              }}
              className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 text-xs"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={() => navigate('/documents')}
        className="mt-3 text-left text-sm bg-gray-800 hover:bg-gray-700 rounded p-2"
      >
        📄 My Documents
      </button>

      <div className="mt-4 pt-4 border-t border-gray-800 flex justify-between items-center text-sm">
        <div>
          <p>{user?.name}</p>
          <p className="text-xs text-gray-500">{user?.credits} credits</p>
        </div>
        <button
          onClick={() => {
            logout()
            toast.success('Logged out')
          }}
          className="text-gray-500 hover:text-white text-xs"
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default Sidebar
