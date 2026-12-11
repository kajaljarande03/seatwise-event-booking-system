
package com.example.demo.repository;

import com.example.demo.entity.EventSeat;
import com.example.demo.entity.SeatStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface EventSeatRepository
        extends JpaRepository<EventSeat, Long> {

    List<EventSeat> findByEventId(Long eventId);
    boolean existsByEventIdAndSeatId(Long eventId, Long seatId);

    List<EventSeat> findByEventIdAndStatus(
            Long eventId,
            SeatStatus status
    );

    Optional<EventSeat> findByEventIdAndSeatId(
            Long eventId,
            Long seatId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<EventSeat> findByEventIdAndSeatIdAndStatus(
            Long eventId,
            Long seatId,
            SeatStatus status
    );
}
