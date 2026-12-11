
import { useState } from 'react'
import './App.css'

function Login({ onLoginSuccess, onClose }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        'http://localhost:8081/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      )

      const result = await response.text()

      if (!response.ok) {
        let errorMessage = 'Invalid email or password.'

        try {
          const parsed = JSON.parse(result)
          errorMessage = parsed.message || errorMessage
        } catch {
          errorMessage = result || errorMessage
        }

        throw new Error(errorMessage)
      }

      const token = result.trim().replace(/^"|"$/g, '')

      if (!token) {
        throw new Error('Login failed. Please try again.')
      }

      localStorage.setItem('token', token)

      // Fetch logged-in user profile
      const profileResponse = await fetch(
        'http://localhost:8081/api/user/profile',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!profileResponse.ok) {
        throw new Error('Unable to load user profile.')
      }

      const user = await profileResponse.json()

      localStorage.setItem('userName', user.fullName)
      localStorage.setItem('userEmail', user.email)
      localStorage.setItem('userRole', user.role)

      onLoginSuccess?.()

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">

        <button
          type="button"
          className="login-x-btn"
          onClick={onClose}
          aria-label="Close login"
        >
          ×
        </button>

        <div className="login-logo">SEATWISE</div>

        <h2>Welcome Back!</h2>

        <p className="login-subtitle">
          Login to continue your event experience.
        </p>

        <form onSubmit={handleLogin}>

          <div className="login-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login to Account'}
          </button>

          <button
            type="button"
            className="login-cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

        </form>

        <p className="login-footer">
          Your event journey starts here.
        </p>

      </div>
    </div>
  )
}

export default Login


