import { useState } from 'react'
import type { ReactNode } from 'react'
import { BrowserRouter, useNavigate } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import type { LoginCredentials } from './pages/LoginPage'

interface AuthGuardProps {
  user: LoginCredentials | null
  onLogin: (credentials: LoginCredentials) => void
  loginError: string
  children: ReactNode
}

interface RestoredSession {
  user: LoginCredentials | null
  error: string
}

const SESSION_KEY = 'shop-erp-demo-username'

function restoreSession(): RestoredSession {
  try {
    const username = window.localStorage.getItem(SESSION_KEY)
    return {
      user: username ? { username } : null,
      error: '',
    }
  } catch (error) {
    console.error('Unable to restore the demo session from browser storage.', error)
    return {
      user: null,
      error: 'Browser storage is unavailable, so the demo session could not be restored.',
    }
  }
}

function AuthGuard({ user, onLogin, loginError, children }: AuthGuardProps) {
  if (user === null) {
    return <LoginPage onLogin={onLogin} authError={loginError} />
  }

  return children
}

function AppContent() {
  const navigate = useNavigate()
  const [initialSession] = useState(restoreSession)
  const [signedInUser, setSignedInUser] = useState<LoginCredentials | null>(initialSession.user)
  const [storageError, setStorageError] = useState(initialSession.error)

  const handleLogin = (credentials: LoginCredentials) => {
    try {
      window.localStorage.setItem(SESSION_KEY, credentials.username)
    } catch (error) {
      console.error('Unable to save the demo session to browser storage.', error)
      setStorageError('Browser storage is unavailable, so the demo session could not be saved.')
      return
    }

    setStorageError('')
    setSignedInUser(credentials)
    navigate('/')
  }

  const handleSignOut = () => {
    try {
      window.localStorage.removeItem(SESSION_KEY)
    } catch (error) {
      console.error('Unable to clear the demo session from browser storage.', error)
      setStorageError('Browser storage is unavailable, so the demo session could not be cleared.')
      return
    }

    setStorageError('')
    setSignedInUser(null)
    navigate('/')
  }

  const protectedContent = signedInUser ? (
    <DashboardPage username={signedInUser.username} onSignOut={handleSignOut} />
  ) : null

  return (
    <AuthGuard user={signedInUser} onLogin={handleLogin} loginError={storageError}>
      {protectedContent}
    </AuthGuard>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
