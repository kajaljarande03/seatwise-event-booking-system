
import { useState, useEffect } from 'react'
import html2pdf from 'html2pdf.js'
import './App.css'

import MyBookings from './MyBookings'
import Login from './Login'
import Register from './Register'
import AdminDashboard from './AdminDashboard'
import UserDashboard from './pages/UserDashboard'
import UserProfile from './pages/UserProfile'

function App() {
  const [events, setEvents] = useState([])

  const categoryImages = {
    'Technology & IT': '/events/technology.jpg',
    'Music & Entertainment': '/events/music.jpg',
    'Business & Startup': '/events/business.jpg',
    Sports: '/events/sports.jpg',
    'Art & Culture': '/events/art.jpg',
    'Workshops & Training': '/events/workshops.jpg',
    'Food Festivals': '/events/food.jpg',
    'Career & Education': '/events/career.jpg',
  }

  const categories = [
    'All',
    'Technology & IT',
    'Music & Entertainment',
    'Business & Startup',
    'Sports',
    'Art & Culture',
    'Workshops & Training',
    'Food Festivals',
    'Career & Education',
  ]

  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [seatsLoading, setSeatsLoading] = useState(false)
  const [seatsError, setSeatsError] = useState('')

  const [selectedSeat, setSelectedSeat] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)

  const [bookingTicket, setBookingTicket] = useState(null)
  const [ticketDownloading, setTicketDownloading] = useState(false)

  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showUserProfile, setShowUserProfile] = useState(false)

  // User Dashboard will open only when selected from profile menu
  const [showUserDashboard, setShowUserDashboard] = useState(false)

  const [userName, setUserName] = useState(
    localStorage.getItem('userName') || ''
  )

  const isLoggedIn = Boolean(localStorage.getItem('token'))

  const userRole = isLoggedIn
    ? localStorage.getItem('userRole') || ''
    : ''

  const filteredEvents =
    selectedCategory === 'All'
      ? events
      : events.filter(
          (event) =>
            (event.category || '').trim().toLowerCase() ===
            selectedCategory.trim().toLowerCase()
        )

  // Format Booking Date and Time
  const formatBookingDate = (value) => {
    if (!value) return 'N/A'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return String(value)
    }

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  // Load Events
  useEffect(() => {
    fetch('http://localhost:8081/api/events')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load events')
        }
        return response.json()
      })
      .then((data) => {
        setEvents(data)
        setError('')
        setLoading(false)
      })
      .catch((error) => {
        console.error('EVENTS LOADING ERROR:', error)
        setError(error.message)
        setLoading(false)
      })
  }, [])

  // Load Event-wise Seats
  const loadEventSeats = async (eventId) => {
    const token = localStorage.getItem('token')

    if (!token) {
      throw new Error('Please login to select seats.')
    }

    const response = await fetch(
      `http://localhost:8081/api/events/${eventId}/Seats`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    )

    if (!response.ok) {
      throw new Error('Unable to load event seats')
    }

    const eventSeats = await response.json()

    return eventSeats.map((eventSeat) => ({
      id: eventSeat.seat.id,
      seatNumber: eventSeat.seat.seatNumber,
      seatType: eventSeat.seat.seatType,
      status: eventSeat.status,
    }))
  }

  // Book Now
  const handleBookNow = async (event) => {
    if (!localStorage.getItem('token')) {
      setShowLogin(true)
      return
    }

    setSelectedEvent(event)
    setSelectedSeat(null)
    setPaymentMethod('')
    setSeats([])
    setSeatsError('')
    setBookingMessage('')
    setSeatsLoading(true)

    try {
      const data = await loadEventSeats(event.id)
      setSeats(data)
    } catch (error) {
      setSeatsError(error.message)
    } finally {
      setSeatsLoading(false)
    }
  }

  // Confirm Booking
  const handleConfirmBooking = async () => {
    if (!selectedEvent || !selectedSeat) {
      setBookingMessage('Please select a seat first.')
      return
    }

    if (!paymentMethod) {
      setBookingMessage('Please select a payment method.')
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      setShowLogin(true)
      return
    }

    setBookingLoading(true)
    setBookingMessage('')

    try {
      const response = await fetch(
        `http://localhost:8081/api/bookings/${selectedEvent.id}/${selectedSeat.id}?paymentMethod=${encodeURIComponent(paymentMethod)}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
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
            : data?.message || 'Booking failed. Please try again.'
        )
      }

      const ticket = {
        ...(typeof data === 'object' && data !== null ? data : {}),

        id: data?.id ?? null,

        customerName:
          data?.customerName ||
          localStorage.getItem('userName') ||
          'Customer',

        bookingDate:
          data?.bookingDate || new Date().toISOString(),

        eventName: data?.eventName || selectedEvent.eventName,
        category: data?.category || selectedEvent.category,
        eventDate: data?.eventDate || selectedEvent.eventDate,
        eventTime: data?.eventTime || selectedEvent.eventTime,
        price: data?.price ?? selectedEvent.price,

        seatNumber: data?.seatNumber || selectedSeat.seatNumber,
        seatType: data?.seatType || selectedSeat.seatType,

        venueName:
          data?.venueName ||
          selectedEvent.venue?.venueName ||
          selectedEvent.location ||
          'Venue not available',

        paymentMethod: data?.paymentMethod || paymentMethod,
        status: data?.status || 'CONFIRMED',
      }

      setBookingTicket(ticket)

      setSelectedEvent(null)
      setSelectedSeat(null)
      setPaymentMethod('')
      setSeats([])
      setBookingMessage('')

    } catch (error) {
      console.error('BOOKING ERROR:', error)
      setBookingMessage(error.message || 'Booking failed.')
    } finally {
      setBookingLoading(false)
    }
  }

  // Close Seat Selection
  const handleCloseSeats = () => {
    if (bookingLoading) return

    setSelectedEvent(null)
    setSelectedSeat(null)
    setPaymentMethod('')
    setSeats([])
    setSeatsError('')
    setBookingMessage('')
  }

  // Download Ticket PDF
  const handleDownloadTicket = async () => {
    const ticketElement = document.querySelector('.ticket-card')

    if (!ticketElement || !bookingTicket || ticketDownloading) {
      return
    }

    try {
      setTicketDownloading(true)

      const options = {
        margin: 10,
        filename: `SEATWISE_Ticket_${bookingTicket.id || 'Booking'}.pdf`,

        image: {
          type: 'jpeg',
          quality: 0.98,
        },

        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        },

        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'portrait',
        },
      }

      await html2pdf()
        .set(options)
        .from(ticketElement)
        .save()

    } catch (error) {
      console.error('PDF DOWNLOAD ERROR:', error)
      alert('Unable to download ticket. Please try again.')
    } finally {
      setTicketDownloading(false)
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userRole')

    setUserName('')
    setShowProfile(false)
    setShowUserProfile(false)
    setShowUserDashboard(false)

    window.location.reload()
  }

  // Profile Update Success
  const handleProfileUpdated = (name) => {
    setUserName(name)
    localStorage.setItem('userName', name)
  }

  return (
    <div className="app">

      {/* Navbar */}
      <header className="navbar">
        <h2
          onClick={() => setShowUserDashboard(false)}
          style={{ cursor: 'pointer' }}
        >
          SEATWISE
        </h2>

        <nav>
          <a
            href="#home"
            onClick={() => setShowUserDashboard(false)}
          >
            Home
          </a>

          <a
            href="#events"
            onClick={() => setShowUserDashboard(false)}
          >
            Events
          </a>

          <a
            href="#about"
            onClick={() => setShowUserDashboard(false)}
          >
            About
          </a>

          <a
            href="#contact"
            onClick={() => setShowUserDashboard(false)}
          >
            Contact
          </a>

          {isLoggedIn && userRole === 'USER' && (
            <a
              href="#my-bookings"
              onClick={() => setShowUserDashboard(false)}
            >
              My Bookings
            </a>
          )}
        </nav>

        <div className="auth-buttons">
          {isLoggedIn ? (
            <button
              className="profile-icon"
              onClick={() => setShowProfile(!showProfile)}
              title={userName || 'Profile'}
            >
              {userName
                ? userName
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join('')
                    .toUpperCase()
                : 'U'}
            </button>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => setShowLogin(true)}
              >
                Login
              </button>

              <button
                className="login-btn"
                onClick={() => setShowRegister(true)}
              >
                Register
              </button>
            </>
          )}

          {/* Profile Dropdown */}
          {showProfile && isLoggedIn && (
            <div className="profile-menu">
              <h3>{userName}</h3>
              <p>{localStorage.getItem('userEmail')}</p>

              {userRole === 'USER' && (
                <button
                  onClick={() => {
                    setShowProfile(false)
                    setShowUserDashboard(true)
                    window.scrollTo({
                      top: 0,
                      behavior: 'smooth',
                    })
                  }}
                >
                  Dashboard
                </button>
              )}

              <button
                onClick={() => {
                  setShowProfile(false)
                  setShowUserProfile(true)
                }}
              >
                View / Edit Profile
              </button>

              <button onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* User Profile */}
      {showUserProfile && isLoggedIn && (
        <UserProfile
          onClose={() => setShowUserProfile(false)}
          onProfileUpdated={handleProfileUpdated}
        />
      )}

      {/* Login */}
      {showLogin && (
        <Login
          onClose={() => setShowLogin(false)}
          onLoginSuccess={() => {
            setShowLogin(false)
            setShowUserDashboard(false)
            window.location.reload()
          }}
        />
      )}

      {/* Register */}
      {showRegister && (
        <Register
          onClose={() => setShowRegister(false)}
          onShowLogin={() => {
            setShowRegister(false)
            setShowLogin(true)
          }}
        />
      )}

      {/* Admin Dashboard */}
      {isLoggedIn && userRole === 'ADMIN' && <AdminDashboard />}

      {/* User Dashboard - opens only from KJ profile menu */}
      {isLoggedIn && userRole === 'USER' && showUserDashboard && (
        <div className="user-dashboard-view">
          <button
            className="login-btn"
            onClick={() => setShowUserDashboard(false)}
            style={{ margin: '20px' }}
          >
            ← Back to Home
          </button>

          <UserDashboard />
        </div>
      )}

      {/* Home Page Content */}
      {!showUserDashboard && (
        <>

          {/* Hero Section */}
          <main className="hero" id="home">
            <p className="tagline">SMART EVENT BOOKING PLATFORM</p>

            <h1>
              Book Your Seat.
              <br />
              Enjoy Your Event.
            </h1>

            <p className="description">
              Discover exciting events and reserve your favourite seats
              with SEATWISE. Your perfect event experience starts here.
            </p>

            <button
              className="explore-btn"
              onClick={() =>
                document.getElementById('events')?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
            >
              Explore Events
            </button>
          </main>

          {/* Events Section */}
          <section className="events-section" id="events">
            <p className="section-tagline">FIND YOUR EXPERIENCE</p>

            <h2>Upcoming Events</h2>

            <p>
              Discover exciting events and book your favourite seats.
            </p>

            <div className="category-filter">
              <label htmlFor="category">Filter by Category: </label>

              <select
                id="category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {loading && <p>Loading events...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && events.length === 0 && (
              <p>No events available right now.</p>
            )}

            {!loading && !error && events.length > 0 && (
              <div className="events-grid">
                {filteredEvents.length > 0 ? (
                  filteredEvents.map((event) => (
                    <div className="event-card" key={event.id}>
                      <img
                        className="event-cover"
                        src={
                          categoryImages[event.category] ||
                          '/events/technology.jpg'
                        }
                        alt={event.eventName}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />

                      <h3>{event.eventName}</h3>

                      <p className="event-category">
                        {event.category || 'General'}
                      </p>

                      <p>{event.description}</p>

                      <div className="event-details">
                        <p>📅 {event.eventDate}</p>
                        <p>🕒 {event.eventTime}</p>
                        <p>📍 {event.location}</p>
                        <p>🏛️ {event.venue?.venueName}</p>
                        <p>🎟️ Total Seats: {event.totalSeats}</p>
                      </div>

                      <h3 className="event-price">₹{event.price}</h3>

                      <button
                        className="book-btn"
                        onClick={() => handleBookNow(event)}
                      >
                        Book Now
                      </button>
                    </div>
                  ))
                ) : (
                  <p>No events found in this category.</p>
                )}
              </div>
            )}
          </section>

          {/* My Bookings */}
          {isLoggedIn && userRole === 'USER' && (
            <div id="my-bookings">
              <MyBookings />
            </div>
          )}

          {/* About Section */}
          <section className="about-section" id="about">
            <h2>About SEATWISE</h2>

            <p>
              SEATWISE is a smart event booking platform that helps users
              discover events, select available seats and book tickets easily.
            </p>
          </section>

          {/* Contact Section */}
          <section className="contact-section" id="contact">
            <h2>Contact Us</h2>

            <p>
              Welcome to SEATWISE. Your event experience matters to us!
            </p>
          </section>

          {/* Footer */}
          <footer className="footer">
            <p>© 2026 SEATWISE. All Rights Reserved.</p>
          </footer>

        </>
      )}

      {/* Seat Selection Popup */}
      {selectedEvent && (
        <div
          className="seat-modal-overlay"
          onClick={handleCloseSeats}
        >
          <div
            className="seat-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="seat-modal-header">
              <div>
                <p className="section-tagline">RESERVE YOUR SPOT</p>
                <h2>Select Your Seat</h2>
                <h3>{selectedEvent.eventName}</h3>
              </div>

              <button
                className="seat-modal-close"
                onClick={handleCloseSeats}
                disabled={bookingLoading}
              >
                ✕
              </button>
            </div>

            <div className="seat-legend">
              <span>
                <i className="legend-box available"></i> Available
              </span>
              <span>
                <i className="legend-box selected"></i> Selected
              </span>
              <span>
                <i className="legend-box booked"></i> Booked
              </span>
            </div>

            <div className="screen-label">
              SCREEN THIS SIDE
            </div>

            {seatsLoading && <p>Loading event seats...</p>}

            {seatsError && (
              <p className="error-message">{seatsError}</p>
            )}

            {!seatsLoading && !seatsError && seats.length === 0 && (
              <p>No seats found for this event.</p>
            )}

            {!seatsLoading && !seatsError && seats.length > 0 && (
              <div className="seat-grid">
                {seats.map((seat) => (
                  <button
                    type="button"
                    className={`seat-item ${
                      seat.status === 'BOOKED'
                        ? 'booked'
                        : selectedSeat?.id === seat.id
                          ? 'selected'
                          : 'available'
                    }`}
                    key={seat.id}
                    disabled={
                      seat.status !== 'AVAILABLE' || bookingLoading
                    }
                    onClick={() => {
                      setSelectedSeat(seat)
                      setBookingMessage('')
                    }}
                  >
                    {seat.seatNumber}
                  </button>
                ))}
              </div>
            )}

            {selectedSeat && (
              <div className="selected-seat-info">
                <p>
                  Selected Seat:{' '}
                  <strong>{selectedSeat.seatNumber}</strong>
                </p>
                <p>Seat Type: {selectedSeat.seatType}</p>
              </div>
            )}

            {selectedSeat && (
              <div
                className="payment-method-section"
                style={{ margin: '18px 0', textAlign: 'left' }}
              >
                <label
                  htmlFor="paymentMethod"
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '700',
                  }}
                >
                  Select Payment Method
                </label>

                <select
                  id="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value)
                    setBookingMessage('')
                  }}
                  disabled={bookingLoading}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '15px',
                  }}
                >
                  <option value="">Choose payment method</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>
            )}

            <button
              className="book-btn modal-confirm-btn"
              onClick={handleConfirmBooking}
              disabled={!selectedSeat || !paymentMethod || bookingLoading}
            >
              {bookingLoading ? 'Booking...' : 'Confirm Booking'}
            </button>

            {bookingMessage && (
              <p className="booking-message">
                {bookingMessage}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Booking Success Ticket Popup */}
      {bookingTicket && (
        <div className="ticket-overlay">
          <div className="ticket-card">

            <button
              className="ticket-close"
              onClick={() => setBookingTicket(null)}
              disabled={ticketDownloading}
            >
              ✕
            </button>

            <div className="ticket-success">
              <span>✓</span>
              <h2>Booking Successful!</h2>
              <p>Your event ticket is ready.</p>
            </div>

            <div className="ticket-brand">
              <h2>SEATWISE</h2>
              <p>YOUR EVENT TICKET</p>
            </div>

            <div className="ticket-event">
              <p>EVENT NAME</p>
              <h2>{bookingTicket.eventName || 'Event'}</h2>
              <span>
                {bookingTicket.category || 'Event Category'}
              </span>
            </div>

            <div className="ticket-divider"></div>

            <div className="ticket-details">

              <div>
                <p>CUSTOMER NAME</p>
                <h3>{bookingTicket.customerName || 'Customer'}</h3>
              </div>

              <div>
                <p>BOOKING ID</p>
                <h3>#{bookingTicket.id ?? 'N/A'}</h3>
              </div>

              <div>
                <p>BOOKING DATE & TIME</p>
                <h3>{formatBookingDate(bookingTicket.bookingDate)}</h3>
              </div>

              <div>
                <p>SEAT NUMBER</p>
                <h3>{bookingTicket.seatNumber || 'N/A'}</h3>
              </div>

              <div>
                <p>EVENT DATE</p>
                <h3>{bookingTicket.eventDate || 'N/A'}</h3>
              </div>

              <div>
                <p>EVENT TIME</p>
                <h3>{bookingTicket.eventTime || 'N/A'}</h3>
              </div>

              <div>
                <p>SEAT TYPE</p>
                <h3>{bookingTicket.seatType || 'N/A'}</h3>
              </div>

              <div>
                <p>PRICE</p>
                <h3>₹{bookingTicket.price ?? 0}</h3>
              </div>

              <div>
                <p>PAYMENT METHOD</p>
                <h3>{bookingTicket.paymentMethod || 'N/A'}</h3>
              </div>

            </div>

            <div className="ticket-venue">
              <p>VENUE</p>
              <h3>{bookingTicket.venueName || 'N/A'}</h3>
            </div>

            <div className="ticket-status">
              <span>● {bookingTicket.status}</span>
            </div>

            <button
              className="ticket-download-btn"
              onClick={handleDownloadTicket}
              disabled={ticketDownloading}
            >
              {ticketDownloading
                ? 'Generating PDF...'
                : 'Download Ticket PDF'}
            </button>

            <p className="ticket-footer">
              Thank you for booking with SEATWISE!
            </p>

          </div>
        </div>
      )}

    </div>
  )
}

export default App
