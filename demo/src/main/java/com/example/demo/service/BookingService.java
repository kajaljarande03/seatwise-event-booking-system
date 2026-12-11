
package com.example.demo.service;

import com.example.demo.dto.BookingResponse;
import com.example.demo.entity.Booking;
import com.example.demo.entity.BookingStatus;
import com.example.demo.entity.Event;
import com.example.demo.entity.EventSeat;
import com.example.demo.entity.Seat;
import com.example.demo.entity.SeatStatus;
import com.example.demo.entity.User;

import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.EventRepository;
import com.example.demo.repository.EventSeatRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EventSeatRepository eventSeatRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;

    public BookingService(
            BookingRepository bookingRepository,
            EventSeatRepository eventSeatRepository,
            UserRepository userRepository,
            EventRepository eventRepository) {

        this.bookingRepository = bookingRepository;
        this.eventSeatRepository = eventSeatRepository;
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
    }

    // Create Booking
    @Transactional
    public BookingResponse createBooking(
            String email,
            Long seatId,
            Long eventId,
            String paymentMethod) {

        if (paymentMethod == null || paymentMethod.isBlank()) {
            throw new RuntimeException("Payment method is required");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new RuntimeException("Event not found"));

        EventSeat eventSeat = eventSeatRepository
                .findByEventIdAndSeatIdAndStatus(
                        eventId,
                        seatId,
                        SeatStatus.AVAILABLE
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Seat is not available for this event"
                        ));

        Seat seat = eventSeat.getSeat();

        eventSeat.setStatus(SeatStatus.BOOKED);
        eventSeatRepository.save(eventSeat);

        Booking booking = new Booking();

        booking.setUser(user);
        booking.setSeat(seat);
        booking.setEvent(event);
        booking.setBookingDate(LocalDateTime.now());
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setPaymentMethod(paymentMethod);

        Booking savedBooking = bookingRepository.save(booking);

        return new BookingResponse(savedBooking);
    }

    // Get All Bookings - Admin
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // Get My Bookings
    public List<BookingResponse> getMyBookings(String email) {

        List<Booking> bookings =
                bookingRepository.findByUserEmail(email);

        return bookings.stream()
                .map(BookingResponse::new)
                .toList();
    }

    // Cancel Booking
    @Transactional
    public BookingResponse cancelBooking(
            Long bookingId,
            String email) {

        Booking booking = bookingRepository
                .findByIdAndUserEmail(bookingId, email)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException(
                    "Booking is already cancelled"
            );
        }

        booking.setStatus(BookingStatus.CANCELLED);

        if (booking.getEvent() != null) {

            EventSeat eventSeat = eventSeatRepository
                    .findByEventIdAndSeatId(
                            booking.getEvent().getId(),
                            booking.getSeat().getId()
                    )
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Event seat mapping not found"
                            ));

            eventSeat.setStatus(SeatStatus.AVAILABLE);
            eventSeatRepository.save(eventSeat);
        }

        Booking cancelledBooking =
                bookingRepository.save(booking);

        return new BookingResponse(cancelledBooking);
    }
}



