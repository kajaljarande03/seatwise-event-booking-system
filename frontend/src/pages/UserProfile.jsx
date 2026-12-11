
import { useEffect, useState } from 'react'

function UserProfile({ onClose, onProfileUpdated }) {
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    role: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:8081/api/user/profile',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Unable to load profile.')
      }

      const data = await response.json()
      setProfile(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    })
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:8081/api/user/profile',
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fullName: profile.fullName,
            phoneNumber: profile.phoneNumber,
          }),
        }
      )

      if (!response.ok) {
        throw new Error('Profile update failed.')
      }

      const updatedProfile = await response.json()
      setProfile(updatedProfile)
      localStorage.setItem('userName', updatedProfile.fullName)

      if (onProfileUpdated) {
        onProfileUpdated(updatedProfile.fullName)
      }

      setMessage('Profile updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div style={styles.overlay}>Loading profile...</div>
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2>My Profile</h2>
          <button style={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        {error && <p style={styles.error}>{error}</p>}
        {message && <p style={styles.success}>{message}</p>}

        <form onSubmit={handleUpdate}>
          <label style={styles.label}>Full Name</label>
          <input
            style={styles.input}
            type="text"
            name="fullName"
            value={profile.fullName || ''}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email"
            value={profile.email || ''}
            readOnly
          />

          <label style={styles.label}>Mobile Number</label>
          <input
            style={styles.input}
            type="tel"
            name="phoneNumber"
            value={profile.phoneNumber || ''}
            onChange={handleChange}
          />

          <label style={styles.label}>Role</label>
          <input
            style={styles.input}
            value={profile.role || ''}
            readOnly
          />

          <button
            type="submit"
            style={styles.saveButton}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    padding: '15px',
  },
  modal: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '15px',
    width: '100%',
    maxWidth: '450px',
    maxHeight: '90vh',
    overflowY: 'auto',
    color: '#111827',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  closeButton: {
    border: 'none',
    background: 'transparent',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#334155',
  },
  label: {
    display: 'block',
    marginBottom: '7px',
    marginTop: '15px',
    fontWeight: '700',
    color: '#334155',
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #cbd5e1',
    borderRadius: '7px',
    boxSizing: 'border-box',
    fontSize: '15px',
    color: '#111827',
  },
  saveButton: {
    width: '100%',
    padding: '13px',
    marginTop: '25px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  closeButton: {
    border: 'none',
    background: 'transparent',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#334155',
  },
  error: {
    color: '#dc2626',
    fontWeight: '600',
  },
  success: {
    color: '#15803d',
    fontWeight: '600',
  },
}

export default UserProfile
