
import { useEffect, useState } from 'react'

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function formatDateTime(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const loadBookings = async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      setError('Please login to view your bookings.')
      setLoading(false)
      return
    }

    try {
      setError('')

      const response = await fetch(
        'http://localhost:8081/api/bookings/my',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()
      let data = null

      if (responseText.trim()) {
        try {
          data = JSON.parse(responseText)
        } catch {
          data = responseText
        }
      }

      if (!response.ok) {
        throw new Error(
          typeof data === 'string'
            ? data
            : data?.message || 'Unable to load bookings.'
        )
      }

      setBookings(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load bookings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmed) return

    const token = localStorage.getItem('token')

    if (!token) {
      setError('Please login again.')
      return
    }

    setCancellingId(bookingId)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `http://localhost:8081/api/bookings/${bookingId}/cancel`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()
      let data = null

      if (responseText.trim()) {
        try {
          data = JSON.parse(responseText)
        } catch {
          data = responseText
        }
      }

      if (!response.ok) {
        throw new Error(
          typeof data === 'string'
            ? data
            : data?.message || 'Unable to cancel booking.'
        )
      }

      setMessage('Booking cancelled successfully!')
      await loadBookings()
    } catch (err) {
      setError(err.message || 'Unable to cancel booking.')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <section className="events-section" id="my-bookings">

      <p className="section-tagline">YOUR BOOKINGS</p>

      <h2>My Bookings</h2>

      <p>View and manage your reserved event seats.</p>

      {loading && (
        <p>Loading your bookings...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {message && (
        <p className="success-message">{message}</p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="event-card">
          <h3>No Bookings Found</h3>
          <p>You have not booked any tickets yet.</p>
        </div>
      )}

      <div className="events-grid">

        {bookings.map((booking) => (

          <div className="event-card" key={booking.id}>

            <h3>{booking.eventName || 'Event Booking'}</h3>

            <p>
              <strong>Booking ID:</strong> #{booking.id}
            </p>

            <p>
              <strong>Customer Name:</strong>{' '}
              {booking.customerName || 'Customer'}
            </p>

            <p>
              <strong>Category:</strong>{' '}
              {booking.category || 'Not available'}
            </p>

            <hr />

            <p>
              <strong>Event Date:</strong>{' '}
              {formatDate(booking.eventDate)}
            </p>

            <p>
              <strong>Event Time:</strong>{' '}
              {booking.eventTime || 'Not available'}
            </p>

            <p>
              <strong>Seat Number:</strong>{' '}
              {booking.seatNumber || 'Not available'}
            </p>

            <p>
              <strong>Seat Type:</strong>{' '}
              {booking.seatType || 'Not available'}
            </p>

            <p>
              <strong>Venue:</strong>{' '}
              {booking.venueName || 'Not available'}
            </p>

            <hr />

            <p>
              <strong>Booking Date & Time:</strong>
            </p>

            <p>{formatDateTime(booking.bookingDate)}</p>

            <p>
              <strong>Payment Method:</strong>{' '}
              {booking.paymentMethod || 'Not available'}
            </p>

            <p>
              <strong>Price:</strong>{' '}
              {booking.price != null
                ? `₹${booking.price}`
                : 'Not available'}
            </p>

            <p>
              <strong>Status:</strong>{' '}
              <span
                className={
                  booking.status === 'CONFIRMED'
                    ? 'booking-confirmed'
                    : 'booking-cancelled'
                }
              >
                {booking.status || 'UNKNOWN'}
              </span>
            </p>

            {booking.status === 'CONFIRMED' && (

              <button
                className="book-btn"
                onClick={() => handleCancelBooking(booking.id)}
                disabled={cancellingId === booking.id}
              >
                {cancellingId === booking.id
                  ? 'Cancelling...'
                  : 'Cancel Booking'}
              </button>

            )}

          </div>

        ))}

      </div>

    </section>
  )
}

export default MyBookings




