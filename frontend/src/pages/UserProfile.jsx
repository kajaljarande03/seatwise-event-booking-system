
import { useEffect, useRef, useState } from 'react'

function UserProfile({ onClose, onProfileUpdated }) {
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    role: '',
    profilePhoto: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [photoSaving, setPhotoSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const fileInputRef = useRef(null)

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

  // Upload Profile Photo
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    setMessage('')
    setError('')

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Photo size must be less than 2 MB.')
      e.target.value = ''
      return
    }

    try {
      setPhotoSaving(true)

      const reader = new FileReader()

      reader.onload = async () => {
        try {
          const token = localStorage.getItem('token')

          const response = await fetch(
            'http://localhost:8081/api/user/profile/photo',
            {
              method: 'PUT',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                profilePhoto: reader.result,
              }),
            }
          )

          if (!response.ok) {
            throw new Error('Profile photo upload failed.')
          }

          const updatedProfile = await response.json()

          setProfile(updatedProfile)
          setMessage('Profile photo updated successfully!')
        } catch (err) {
          setError(err.message)
        } finally {
          setPhotoSaving(false)
          e.target.value = ''
        }
      }

      reader.onerror = () => {
        setError('Unable to read selected photo.')
        setPhotoSaving(false)
        e.target.value = ''
      }

      reader.readAsDataURL(file)
    } catch (err) {
      setError(err.message)
      setPhotoSaving(false)
    }
  }

  // Remove Profile Photo
  const handleRemovePhoto = async () => {
    try {
      setPhotoSaving(true)
      setMessage('')
      setError('')

      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:8081/api/user/profile/photo',
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('Unable to remove profile photo.')
      }

      const updatedProfile = await response.json()
      setProfile(updatedProfile)

      setMessage('Profile photo removed successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setPhotoSaving(false)
    }
  }

  // Update Profile Details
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

          <button
            style={styles.closeButton}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        {/* Profile Photo Section */}
        <div style={styles.photoSection}>
          {profile.profilePhoto ? (
            <img
              src={profile.profilePhoto}
              alt="Profile"
              style={styles.profileImage}
            />
          ) : (
            <div style={styles.defaultAvatar}>
              {profile.fullName
                ? profile.fullName.charAt(0).toUpperCase()
                : 'U'}
            </div>
          )}

          <h3 style={styles.profileName}>
            {profile.fullName || 'User'}
          </h3>

          <p style={styles.photoSubtitle}>Your SEATWISE Profile</p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            style={{ display: 'none' }}
          />

          <div style={styles.photoButtons}>
            <button
              type="button"
              style={styles.photoButton}
              onClick={() => fileInputRef.current?.click()}
              disabled={photoSaving}
            >
              {photoSaving
                ? 'Please wait...'
                : profile.profilePhoto
                  ? 'Change Photo'
                  : 'Upload Photo'}
            </button>

            {profile.profilePhoto && (
              <button
                type="button"
                style={styles.removeButton}
                onClick={handleRemovePhoto}
                disabled={photoSaving}
              >
                Remove
              </button>
            )}
          </div>

          <p style={styles.photoHint}>JPG, PNG • Maximum 2 MB</p>
        </div>

        {error && <p style={styles.error}>{error}</p>}
        {message && <p style={styles.success}>{message}</p>}

        {/* Profile Details */}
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
    borderRadius: '18px',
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

  photoSection: {
    textAlign: 'center',
    padding: '10px 0 20px',
    borderBottom: '1px solid #e2e8f0',
    marginBottom: '15px',
  },

  profileImage: {
    width: '115px',
    height: '115px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '4px solid #dbeafe',
  },

  defaultAvatar: {
    width: '115px',
    height: '115px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '42px',
    fontWeight: 'bold',
    margin: '0 auto',
  },

  profileName: {
    margin: '12px 0 4px',
    color: '#0f172a',
  },

  photoSubtitle: {
    color: '#64748b',
    fontSize: '13px',
    margin: '4px 0 14px',
  },

  photoButtons: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
  },

  photoButton: {
    padding: '10px 18px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },

  removeButton: {
    padding: '10px 18px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },

  photoHint: {
    color: '#94a3b8',
    fontSize: '12px',
    marginTop: '10px',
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

  error: {
    color: '#dc2626',
    fontWeight: '600',
    textAlign: 'center',
  },

  success: {
    color: '#15803d',
    fontWeight: '600',
    textAlign: 'center',
  },
}

export default UserProfile
