import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api'
import { useAppContext } from '../context/AppContext'

const Login = () => {
  const { setToken } = useAppContext()
  const [state, setState] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const url = state === 'login' ? '/api/auth/login' : '/api/auth/register'
    const payload = state === 'login' ? { email, password } : { name, email, password }
    try {
      const { data } = await api.post(url, payload)
      setToken(data.token)
      toast.success(state === 'login' ? 'Welcome back!' : 'Account created')
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Something went wrong')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 p-8 rounded-xl w-80 space-y-4">
      <h1 className="text-xl font-semibold text-white">{state === 'login' ? 'Login' : 'Sign up'}</h1>
      {state === 'register' && (
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          required
          className="w-full p-2 rounded bg-gray-700 text-white outline-none"
        />
      )}
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        type="email"
        required
        className="w-full p-2 rounded bg-gray-700 text-white outline-none"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        type="password"
        required
        className="w-full p-2 rounded bg-gray-700 text-white outline-none"
      />
      <button type="submit" className="w-full bg-purple-700 hover:bg-purple-800 p-2 rounded text-white">
        {state === 'login' ? 'Login' : 'Create account'}
      </button>
      <p
        className="text-sm text-gray-400 text-center cursor-pointer"
        onClick={() => setState(state === 'login' ? 'register' : 'login')}
      >
        {state === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Login'}
      </p>
    </form>
  )
}

export default Login
