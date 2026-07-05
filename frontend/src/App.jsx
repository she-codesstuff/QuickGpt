import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAppContext } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Chat from './pages/Chat'
import Documents from './pages/Documents'

const App = () => {
  const { user, loadingUser } = useAppContext()

  if (loadingUser) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-900 text-white">
        Loading...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-900">
        <Toaster />
        <Login />
      </div>
    )
  }

  return (
    <div className="flex h-screen w-screen bg-gray-900 text-white">
      <Toaster />
      <Sidebar />
      <Routes>
        <Route path="/" element={<Chat />} />
        <Route path="/documents" element={<Documents />} />
      </Routes>
    </div>
  )
}

export default App
