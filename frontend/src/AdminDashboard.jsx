
import { useEffect, useState } from 'react'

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

function AdminDashboard() {
  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [users, setUsers] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [cancelLoadingId, setCancelLoadingId] = useState(null)
  const [selectedBooking, setSelectedBooking] = useState(null)

  // Search and Filter States
  const [bookingSearch, setBookingSearch] = useState('')
  const [bookingFilter, setBookingFilter] = useState('ALL')

  const emptyForm = {
    eventName: '',
    description: '',
    category: 'Technology & IT',
    eventDate: '',
    eventTime: '',
    location: '',
    price: '',
    totalSeats: '',
    venue: { id: '' }
  }

  const [form, setForm] = useState(emptyForm)

  const token = localStorage.getItem('token')

  // Load Events
  const loadEvents = async () => {
    try {
      const response = await fetch(
        'http://localhost:8081/api/events',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()

      if (!response.ok) {
        throw new Error('Unable to load events.')
      }

      const data = responseText.trim()
        ? JSON.parse(responseText)
        : []

      setEvents(Array.isArray(data) ? data : [])

    } catch (err) {
      setError(err.message || 'Unable to load events.')
    } finally {
      setLoading(false)
    }
  }

  // Load All Bookings
  const loadBookings = async () => {
    try {
      const response = await fetch(
        'http://localhost:8081/api/bookings/admin',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()

      if (!response.ok) {
        throw new Error('Unable to load bookings.')
      }

      const data = responseText.trim()
        ? JSON.parse(responseText)
        : []

      setBookings(Array.isArray(data) ? data : [])

    } catch (err) {
      console.error('Booking loading error:', err.message)
      setError(err.message || 'Unable to load bookings.')
    }
  }

  // Load Total Users
  const loadTotalUsers = async () => {
    try {
      const response = await fetch(
        'http://localhost:8081/api/user/admin/total-users',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()

      if (!response.ok) {
        throw new Error('Unable to load total users.')
      }

      const count = responseText.trim()
        ? Number(JSON.parse(responseText))
        : 0

      setTotalUsers(Number.isFinite(count) ? count : 0)

    } catch (err) {
      console.error('Total users error:', err.message)
    }
  }

  // Load Registered Users
  const loadUsers = async () => {
    try {
      const response = await fetch(
        'http://localhost:8081/api/user/admin/all-users',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const responseText = await response.text()

      if (!response.ok) {
        throw new Error('Unable to load registered users.')
      }

      const data = responseText.trim()
        ? JSON.parse(responseText)
        : []

      setUsers(Array.isArray(data) ? data : [])

    } catch (err) {
      console.error('Users loading error:', err.message)
      setError(err.message || 'Unable to load registered users.')
    }
  }

  // Load Dashboard Data
  useEffect(() => {
    if (!token) {
      setError('Please login as admin.')
      setLoading(false)
      return
    }

    loadEvents()
    loadBookings()
    loadTotalUsers()
    loadUsers()
  }, [])

  // Dashboard Statistics
  const totalEvents = events.length
  const totalBookings = bookings.length

  const confirmedBookings = bookings.filter(
    booking => booking.status === 'CONFIRMED'
  ).length

  const cancelledBookings = bookings.filter(
    booking => booking.status === 'CANCELLED'
  ).length

  const totalRevenue = bookings
    .filter(booking => booking.status === 'CONFIRMED')
    .reduce(
      (total, booking) => total + (Number(booking.price) || 0),
      0
    )

  // Recent 5 Bookings
  const recentBookings = [...bookings]
    .sort((a, b) =>
      new Date(b.bookingDate || 0) -
      new Date(a.bookingDate || 0)
    )
    .slice(0, 5)

  // Search and Filter Bookings
  const filteredBookings = bookings.filter(booking => {
    const search = bookingSearch.trim().toLowerCase()

    const matchesSearch =
      String(booking.id || '').toLowerCase().includes(search) ||
      String(booking.customerName || '').toLowerCase().includes(search)

    const status = String(booking.status || '').toUpperCase()

    const matchesFilter =
      bookingFilter === 'ALL' ||
      status === bookingFilter

    return matchesSearch && matchesFilter
  })

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'venueId') {
      setForm(previous => ({
        ...previous,
        venue: { id: value }
      }))
    } else {
      setForm(previous => ({
        ...previous,
        [name]: value
      }))
    }
  }

  // Edit Event
  const handleEditEvent = (event) => {
    setEditingId(event.id)

    setForm({
      eventName: event.eventName || '',
      description: event.description || '',
      category: event.category || 'Technology & IT',
      eventDate: event.eventDate || '',
      eventTime: event.eventTime || '',
      location: event.location || '',
      price: event.price ?? '',
      totalSeats: event.totalSeats ?? '',
      venue: { id: event.venue?.id?.toString() || '' }
    })

    setShowForm(true)
    setMessage('')
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Add or Update Event
  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    const isEditing = editingId !== null

    const url = isEditing
      ? `http://localhost:8081/api/events/${editingId}`
      : 'http://localhost:8081/api/events'

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          totalSeats: Number(form.totalSeats),
          venue: { id: Number(form.venue.id) }
        })
      })

      if (!response.ok) {
        throw new Error(
          isEditing
            ? 'Event update failed.'
            : 'Event add failed.'
        )
      }

      setMessage(
        isEditing
          ? 'Event updated successfully!'
          : 'Event added successfully!'
      )

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
      setLoading(true)

      await loadEvents()

    } catch (err) {
      setError(err.message)
    }
  }

  // Delete Event
  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return
    }

    try {
      const response = await fetch(
        `http://localhost:8081/api/events/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Event delete failed.')
      }

      setMessage('Event deleted successfully!')
      setLoading(true)

      await loadEvents()

    } catch (err) {
      setError(err.message)
    }
  }

  // Cancel Booking
  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      `Are you sure you want to cancel Booking #${bookingId}?`
    )

    if (!confirmCancel) return

    setCancelLoadingId(bookingId)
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

      if (!response.ok) {
        throw new Error(
          responseText || 'Booking cancellation failed.'
        )
      }

      setMessage(`Booking #${bookingId} cancelled successfully!`)

      await loadBookings()

    } catch (err) {
      setError(err.message || 'Unable to cancel booking.')
    } finally {
      setCancelLoadingId(null)
    }
  }

  // Cancel Event Edit
  const handleCancelEdit = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  return (
    <section className="events-section admin-dashboard">

      <p className="section-tagline">ADMIN PANEL</p>

      <h2>Admin Dashboard</h2>

      <p>Manage and monitor your SEATWISE platform.</p>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {message && (
        <p className="booking-message">{message}</p>
      )}

      {/* DASHBOARD STATISTICS */}

      <div className="events-grid admin-stats-grid">

        <div className="event-card admin-stat-card">
          <h3>Total Users</h3>
          <h2>{totalUsers}</h2>
          <p>Registered users on platform</p>
        </div>

        <div className="event-card admin-stat-card">
          <h3>Total Events</h3>
          <h2>{totalEvents}</h2>
          <p>Events available on platform</p>
        </div>

        <div className="event-card admin-stat-card">
          <h3>Total Bookings</h3>
          <h2>{totalBookings}</h2>
          <p>All booking records</p>
        </div>

        <div className="event-card admin-stat-card">
          <h3>Confirmed Bookings</h3>
          <h2>{confirmedBookings}</h2>
          <p>Successfully confirmed</p>
        </div>

        <div className="event-card admin-stat-card">
          <h3>Cancelled Bookings</h3>
          <h2>{cancelledBookings}</h2>
          <p>Cancelled reservations</p>
        </div>

        <div className="event-card admin-stat-card">
          <h3>Total Revenue</h3>
          <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
          <p>Confirmed bookings only</p>
        </div>

      </div>

      {/* REGISTERED USERS */}

      <div className="admin-recent-bookings">

        <h3>Registered Users</h3>

        <p>Total Registered Users: {users.length}</p>

        {users.length === 0 ? (
          <p>No registered users available.</p>
        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-booking-table">

              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone Number</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>
                    <td>{user.fullName || 'Not available'}</td>
                    <td>{user.email || 'Not available'}</td>
                    <td>{user.phoneNumber || 'Not available'}</td>
                    <td>
                      <span className={
                        user.role === 'ADMIN'
                          ? 'booking-confirmed'
                          : 'booking-cancelled'
                      }>
                        {user.role || 'USER'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* RECENT BOOKINGS */}

      <div className="admin-recent-bookings">

        <h3>Recent Bookings</h3>

        {bookings.length === 0 ? (
          <p>No bookings available yet.</p>
        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-booking-table">

              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Seat</th>
                  <th>Booking Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentBookings.map(booking => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>
                    <td>{booking.customerName || 'Customer'}</td>
                    <td>{booking.eventName || 'Event'}</td>
                    <td>{booking.seatNumber || 'N/A'}</td>
                    <td>{formatDateTime(booking.bookingDate)}</td>
                    <td>
                      <span className={
                        booking.status === 'CONFIRMED'
                          ? 'booking-confirmed'
                          : 'booking-cancelled'
                      }>
                        {booking.status || 'UNKNOWN'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* BOOKING MANAGEMENT WITH SEARCH AND FILTER */}

      <div className="admin-recent-bookings admin-booking-management">

        <h3>Booking Management</h3>

        <p>Total Bookings: {bookings.length}</p>

        {/* SEARCH AND FILTER */}

        <div className="booking-search-filter">

          <input
            type="text"
            placeholder="Search by Booking ID or Customer Name..."
            value={bookingSearch}
            onChange={(e) => setBookingSearch(e.target.value)}
          />

          <select
            value={bookingFilter}
            onChange={(e) => setBookingFilter(e.target.value)}
          >
            <option value="ALL">All Bookings</option>
            <option value="CONFIRMED">Confirmed Bookings</option>
            <option value="CANCELLED">Cancelled Bookings</option>
          </select>

          <button
            type="button"
            className="booking-reset-btn"
            onClick={() => {
              setBookingSearch('')
              setBookingFilter('ALL')
            }}
          >
            Reset
          </button>

        </div>

        <p className="booking-result-count">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </p>

        {filteredBookings.length === 0 ? (
          <p>No matching bookings found.</p>
        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-booking-table">

              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer Name</th>
                  <th>Event Name</th>
                  <th>Seat Number</th>
                  <th>Booking Date</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map(booking => (
                  <tr key={booking.id}>

                    <td>#{booking.id}</td>

                    <td>
                      {booking.customerName || 'Customer'}
                    </td>

                    <td>
                      {booking.eventName || 'Event'}
                    </td>

                    <td>
                      {booking.seatNumber || 'N/A'}
                    </td>

                    <td>
                      {formatDateTime(booking.bookingDate)}
                    </td>

                    <td>
                      ₹{Number(booking.price || 0).toLocaleString('en-IN')}
                    </td>

                    <td>
                      <span className={
                        booking.status === 'CONFIRMED'
                          ? 'booking-confirmed'
                          : 'booking-cancelled'
                      }>
                        {booking.status || 'UNKNOWN'}
                      </span>
                    </td>

                    <td>
                      <div className="admin-booking-actions">
                        <button
                          type="button"
                          className="admin-view-booking-btn"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View Details
                        </button>

                      {booking.status === 'CONFIRMED' ? (
                        <button
                          type="button"
                          className="admin-cancel-booking-btn"
                          disabled={cancelLoadingId === booking.id}
                          onClick={() => handleCancelBooking(booking.id)}
                        >
                          {cancelLoadingId === booking.id
                            ? 'Cancelling...'
                            : 'Cancel Booking'}
                        </button>
                      ) : (
                        <span className="admin-no-action">
                          No Action
                        </span>
                      )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* BOOKING DETAILS MODAL */}
      {selectedBooking && (
        <div
          className="admin-booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="admin-booking-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-booking-modal-header">
              <div>
                <p className="section-tagline">BOOKING INFORMATION</p>
                <h3>Booking Details</h3>
                <p>Booking ID: #{selectedBooking.id}</p>
              </div>

              <button
                type="button"
                className="admin-booking-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                ×
              </button>
            </div>

            <div className="admin-booking-details-grid">
              <div className="admin-booking-detail-card">
                <h4>Customer Details</h4>
                <p><strong>Name:</strong> {selectedBooking.customerName || selectedBooking.user?.fullName || 'Not available'}</p>
                <p><strong>Email:</strong> {selectedBooking.customerEmail || selectedBooking.email || selectedBooking.user?.email || 'Not available'}</p>
                <p><strong>Phone:</strong> {selectedBooking.customerPhone || selectedBooking.phoneNumber || selectedBooking.user?.phoneNumber || 'Not available'}</p>
              </div>

              <div className="admin-booking-detail-card">
                <h4>Event Details</h4>
                <p><strong>Event:</strong> {selectedBooking.eventName || selectedBooking.event?.eventName || 'Not available'}</p>
                <p><strong>Category:</strong> {selectedBooking.eventCategory || selectedBooking.category || selectedBooking.event?.category || 'Not available'}</p>
                <p><strong>Date:</strong> {selectedBooking.eventDate || selectedBooking.event?.eventDate || 'Not available'}</p>
                <p><strong>Time:</strong> {selectedBooking.eventTime || selectedBooking.event?.eventTime || 'Not available'}</p>
                <p><strong>Venue:</strong> {selectedBooking.venueName || selectedBooking.venue?.name || selectedBooking.event?.venue?.name || selectedBooking.event?.venue?.venueName || 'Not available'}</p>
                <p><strong>Location:</strong> {selectedBooking.location || selectedBooking.event?.location || 'Not available'}</p>
              </div>

              <div className="admin-booking-detail-card">
                <h4>Seat Details</h4>
                <p><strong>Seat Number:</strong> {selectedBooking.seatNumber || selectedBooking.seat?.seatNumber || 'Not available'}</p>
                <p><strong>Seat Type:</strong> {selectedBooking.seatType || selectedBooking.seat?.seatType || selectedBooking.seat?.type || 'Not available'}</p>
              </div>

              <div className="admin-booking-detail-card">
                <h4>Payment & Booking Details</h4>
                <p><strong>Booking Date:</strong> {formatDateTime(selectedBooking.bookingDate)}</p>
                <p><strong>Ticket Price:</strong> ₹{Number(selectedBooking.price || 0).toLocaleString('en-IN')}</p>
                <p><strong>Payment Method:</strong> {selectedBooking.paymentMethod || 'Not available'}</p>
                <p><strong>Payment Status:</strong> {selectedBooking.paymentStatus || selectedBooking.status || 'Not available'}</p>
                <p><strong>Booking Status:</strong> {selectedBooking.status || 'Not available'}</p>
              </div>
            </div>

            <div className="admin-booking-modal-footer">
              <button
                type="button"
                className="admin-view-booking-btn"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD EVENT BUTTON */}

      <button
        className="book-btn admin-add-event-btn"
        onClick={() => {
          if (showForm) {
            handleCancelEdit()
          } else {
            setEditingId(null)
            setForm(emptyForm)
            setShowForm(true)
          }
        }}
      >
        {showForm ? 'Close Form' : '+ Add New Event'}
      </button>

      {/* EVENT FORM */}

      {showForm && (
        <form
          className="admin-event-form"
          onSubmit={handleSubmit}
        >

          <h3>
            {editingId !== null ? 'Edit Event' : 'Add New Event'}
          </h3>

          <div className="admin-form-grid">

            <div className="admin-form-group">
              <label>Event Name</label>
              <input
                name="eventName"
                placeholder="Enter event name"
                value={form.eventName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Technology & IT</option>
                <option>Music & Entertainment</option>
                <option>Business & Startup</option>
                <option>Sports</option>
                <option>Art & Culture</option>
                <option>Workshops & Training</option>
                <option>Food Festivals</option>
                <option>Career & Education</option>
              </select>
            </div>

            <div className="admin-form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Enter event description"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Event Date</label>
              <input
                type="date"
                name="eventDate"
                value={form.eventDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Event Time</label>
              <input
                type="time"
                name="eventTime"
                value={form.eventTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Location</label>
              <input
                name="location"
                placeholder="Enter location"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Venue</label>
              <select
                name="venueId"
                value={form.venue.id}
                onChange={handleChange}
                required
              >
                <option value="">Select Venue</option>
                <option value="2">SEATWISE Auditorium</option>
                <option value="4">SEATWISE Main Hall</option>
              </select>
            </div>

            <div className="admin-form-group">
              <label>Ticket Price (₹)</label>
              <input
                type="number"
                name="price"
                min="0"
                placeholder="Enter ticket price"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Total Seats</label>
              <input
                type="number"
                name="totalSeats"
                min="1"
                placeholder="Enter total seats"
                value={form.totalSeats}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <button
            className="admin-save-btn"
            type="submit"
          >
            {editingId !== null ? 'Update Event' : 'Save Event'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="login-btn"
              onClick={handleCancelEdit}
            >
              Cancel Edit
            </button>
          )}

        </form>
      )}

      {/* ALL EVENTS */}

      <h3 className="admin-all-events-title">All Events</h3>

      {loading && <p>Loading events...</p>}

      {!loading && events.length === 0 && (
        <p>No events available.</p>
      )}

      {!loading && (
        <div className="events-grid">

          {events.map(event => (
            <div className="event-card" key={event.id}>

              <h3>{event.eventName}</h3>

              <p>Category: {event.category}</p>
              <p>Date: {event.eventDate}</p>
              <p>Time: {event.eventTime}</p>
              <p>Price: ₹{event.price}</p>
              <p>Total Seats: {event.totalSeats}</p>

              <button
                className="book-btn"
                onClick={() => handleEditEvent(event)}
              >
                Edit Event
              </button>

              <button
                className="login-btn"
                onClick={() => handleDeleteEvent(event.id)}
              >
                Delete Event
              </button>

            </div>
          ))}

        </div>
      )}

    </section>
  )
}

export default AdminDashboard












