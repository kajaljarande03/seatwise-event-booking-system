package com.example.demo.repository;

import com.example.demo.entity.Seat;
import com.example.demo.entity.SeatStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;
import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByStatus(SeatStatus status);
    List<Seat> findByVenueId(Long venueId);
    List<Seat>findByVenueIdAndStatus(Long venueId, SeatStatus status);
    @Lock (LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Seat s WHERE s.id= :seatId")
    Optional<Seat> findByIdForUpdate(@Param ("seatId")Long seatId);


}