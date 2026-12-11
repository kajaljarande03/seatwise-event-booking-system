
import { useState } from 'react'
import './App.css'

function Register({ onClose, onShowLogin }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        'http://localhost:8081/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      )

      const result = await response.text()

      if (!response.ok) {
        throw new Error(result || 'Registration failed. Please try again.')
      }

      setMessage('Account created successfully! Please login.')
      setFormData({
        fullName: '',
        email: '',
        phoneNumber: '',
        password: ''
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card register-card">

        <button
          type="button"
          className="login-x-btn"
          onClick={onClose}
          aria-label="Close registration"
        >
          ×
        </button>

        <div className="login-logo">SEATWISE</div>

        <h2>Create Account</h2>

        <p className="login-subtitle">
          Register to start your event journey.
        </p>

        <form onSubmit={handleRegister}>

          <div className="login-field">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-field">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="Enter 10 digit mobile number"
              value={formData.phoneNumber}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />
          </div>

          <div className="login-field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength="8"
              required
            />
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          {message && (
            <p className="register-success">{message}</p>
          )}

          <button
            type="submit"
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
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
          Already have an account?{' '}
          <button
            type="button"
            className="register-login-link"
            onClick={onShowLogin}
          >
            Login
          </button>
        </p>

      </div>
    </div>
  )
}

export default Register
