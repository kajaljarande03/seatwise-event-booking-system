
package com.example.demo.repository;

import com.example.demo.entity.Booking;
import com.example.demo.entity.BookingStatus;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Override
    @EntityGraph(attributePaths = {
        "user",
        "seat",
        "seat.venue",
        "event",
        "event.venue"
    })
    List<Booking> findAll();

    @EntityGraph(attributePaths = {
        "user",
        "seat",
        "seat.venue",
        "event",
        "event.venue"
    })
    List<Booking> findByUserEmail(String email);

    @EntityGraph(attributePaths = {
        "user",
        "seat",
        "seat.venue",
        "event",
        "event.venue"
    })
    Optional<Booking> findByIdAndUserEmail(Long id, String email);

    boolean existsByEventIdAndSeatIdAndStatus(
        Long eventId,
        Long seatId,
        BookingStatus status
    );
}
