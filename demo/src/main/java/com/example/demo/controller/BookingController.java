
package com.example.demo.controller;

import com.example.demo.service.BookingService;
import com.example.demo.dto.BookingResponse;


import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Create Booking
    @PostMapping("/{eventId}/{seatId}")
    public ResponseEntity<BookingResponse> createBooking(
            @PathVariable Long eventId,
            @PathVariable Long seatId,
            @RequestParam String paymentMethod,
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                bookingService.createBooking(
                        email,
                        seatId,
                        eventId,
                        paymentMethod
                )
        );
    }

    // Get All Bookings - Admin Only
    @GetMapping("/admin")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {

        List<BookingResponse> bookings =
                bookingService.getAllBookings()
                        .stream()
                        .map(BookingResponse::new)
                        .toList();

        return ResponseEntity.ok(bookings);
    }

    // Get My Bookings
    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                bookingService.getMyBookings(email)
        );
    }

    // Cancel Booking
    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long bookingId,
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                bookingService.cancelBooking(bookingId, email)
        );
    }
}


