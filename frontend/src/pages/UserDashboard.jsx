
import { useEffect, useState } from 'react'

function UserDashboard() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Please login again.')
      }

      const response = await fetch(
        'http://localhost:8081/api/bookings/my',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Unable to load bookings.')
      }

      const data = await response.json()
      setBookings(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Cancel Booking
  const cancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmCancel) return

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `http://localhost:8081/api/bookings/${bookingId}/cancel`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Booking cancellation failed.')
      }

      alert('Booking cancelled successfully!')
      await fetchBookings()
    } catch (err) {
      alert(err.message)
    }
  }

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === 'CONFIRMED'
  )

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === 'CANCELLED'
  )

  // Total Spending - Confirmed bookings only
  const totalSpent = confirmedBookings.reduce(
    (total, booking) => total + (Number(booking.price) || 0),
    0
  )

  if (loading) {
    return <div style={styles.message}>Loading bookings...</div>
  }

  return (
    <div style={styles.container}>

      <div style={styles.header}>
        <h1 style={styles.heading}>My Dashboard</h1>
        <p style={styles.subtitle}>
          Welcome to your SEATWISE account
        </p>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {/* Dashboard Summary Cards */}
      <div style={styles.cards}>

        <div style={styles.card}>
          <p style={styles.cardLabel}>Total Bookings</p>
          <h2 style={styles.cardNumber}>{bookings.length}</h2>
        </div>

        <div style={styles.card}>
          <p style={styles.cardLabel}>Confirmed Bookings</p>
          <h2 style={{ ...styles.cardNumber, color: '#15803d' }}>
            {confirmedBookings.length}
          </h2>
        </div>

        <div style={styles.card}>
          <p style={styles.cardLabel}>Cancelled Bookings</p>
          <h2 style={{ ...styles.cardNumber, color: '#dc2626' }}>
            {cancelledBookings.length}
          </h2>
        </div>

        <div style={styles.card}>
          <p style={styles.cardLabel}>Total Amount Spent</p>
          <h2 style={{ ...styles.cardNumber, color: '#7c3aed' }}>
            ₹{totalSpent.toLocaleString('en-IN')}
          </h2>
        </div>

      </div>

      <h2 style={styles.sectionHeading}>My Bookings</h2>

      {bookings.length === 0 ? (
        <div style={styles.empty}>
          <h3>No Bookings Found</h3>
          <p>You have not booked any events yet.</p>
        </div>
      ) : (

        <div style={styles.bookingList}>

          {bookings.map((booking) => (

            <div key={booking.id} style={styles.bookingCard}>

              <div style={styles.bookingHeader}>
                <h3 style={styles.eventName}>
                  {booking.eventName || 'Event details unavailable'}
                </h3>

                <span
                  style={{
                    ...styles.status,
                    background:
                      booking.status === 'CONFIRMED'
                        ? '#dcfce7'
                        : '#fee2e2',
                    color:
                      booking.status === 'CONFIRMED'
                        ? '#166534'
                        : '#991b1b',
                  }}
                >
                  {booking.status}
                </span>
              </div>

              <div style={styles.details}>
                <p><strong>Booking ID:</strong> #{booking.id}</p>

                <p>
                  <strong>Event Date:</strong>{' '}
                  {booking.eventDate || 'N/A'}
                </p>

                <p>
                  <strong>Event Time:</strong>{' '}
                  {booking.eventTime || 'N/A'}
                </p>

                <p>
                  <strong>Venue:</strong>{' '}
                  {booking.venueName || 'N/A'}
                </p>

                <p>
                  <strong>Seat Number:</strong>{' '}
                  {booking.seatNumber || 'N/A'}
                </p>

                <p>
                  <strong>Ticket Price:</strong>{' '}
                  {booking.price != null
                    ? `₹${booking.price}`
                    : 'N/A'}
                </p>
              </div>

              {booking.status === 'CONFIRMED' && (
                <button
                  onClick={() => cancelBooking(booking.id)}
                  style={styles.cancelButton}
                >
                  Cancel Booking
                </button>
              )}

            </div>

          ))}

        </div>
      )}

    </div>
  )
}

const styles = {
  container: {
    padding: '35px',
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    fontFamily: 'Arial, sans-serif',
    color: '#111827',
  },

  header: {
    marginBottom: '30px',
  },

  heading: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#0f172a',
    margin: '0 0 8px',
  },

  subtitle: {
    fontSize: '16px',
    color: '#475569',
    fontWeight: '500',
  },

  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '22px',
    marginBottom: '40px',
  },

  card: {
    backgroundColor: '#ffffff',
    padding: '25px',
    borderRadius: '14px',
    border: '1px solid #cbd5e1',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
  },

  cardLabel: {
    fontSize: '15px',
    color: '#334155',
    fontWeight: '700',
    margin: '0 0 12px',
  },

  cardNumber: {
    fontSize: '34px',
    color: '#1d4ed8',
    fontWeight: '800',
    margin: 0,
  },

  sectionHeading: {
    fontSize: '25px',
    color: '#0f172a',
    fontWeight: '800',
    marginBottom: '22px',
  },

  bookingList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '22px',
  },

  bookingCard: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '14px',
    border: '1px solid #cbd5e1',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
  },

  bookingHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '18px',
  },

  eventName: {
    fontSize: '19px',
    color: '#0f172a',
    fontWeight: '800',
    margin: 0,
  },

  details: {
    color: '#334155',
    fontSize: '15px',
    lineHeight: '1.7',
  },

  status: {
    padding: '7px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '800',
  },

  cancelButton: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '11px 18px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '12px',
  },

  empty: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '12px',
    color: '#334155',
  },

  error: {
    color: '#b91c1c',
    fontWeight: '700',
  },

  message: {
    padding: '40px',
    textAlign: 'center',
    color: '#0f172a',
    fontSize: '18px',
    fontWeight: '700',
  },
}

export default UserDashboard



