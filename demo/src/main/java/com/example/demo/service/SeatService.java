
package com.example.demo.service;

import com.example.demo.entity.Seat;
import com.example.demo.entity.SeatStatus;
import com.example.demo.entity.Venue;

import com.example.demo.repository.SeatRepository;
import com.example.demo.repository.VenueRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
    private final VenueRepository venueRepository;

    public SeatService(
            SeatRepository seatRepository,
            VenueRepository venueRepository) {

        this.seatRepository = seatRepository;
        this.venueRepository = venueRepository;
    }

    // Create Single Seat
    public Seat createSeat(Seat seat) {
        return seatRepository.save(seat);
    }

    // Generate 50 Seats for a Venue
    @Transactional
    public String generateSeats(Long venueId) {

        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new RuntimeException("Venue not found"));

        List<Seat> existingSeats =
                seatRepository.findByVenueId(venueId);

        Set<String> existingNumbers = existingSeats.stream()
                .map(Seat::getSeatNumber)
                .collect(Collectors.toSet());

        String[] rows = {"A", "B", "C", "D", "E"};

        int createdCount = 0;

        for (String row : rows) {

            for (int number = 1; number <= 10; number++) {

                String seatNumber = row + number;

                if (!existingNumbers.contains(seatNumber)) {

                    Seat seat = new Seat();

                    seat.setSeatNumber(seatNumber);
                    seat.setSeatType("REGULAR");
                    seat.setStatus(SeatStatus.AVAILABLE);
                    seat.setVenue(venue);

                    seatRepository.save(seat);

                    createdCount++;
                }
            }
        }

        return createdCount + " new seats created successfully!";
    }

    // Get All Seats
    public List<Seat> getAllSeats() {
        return seatRepository.findAll();
    }

    // Get All Available Seats
    public List<Seat> getAvailaSeats() {
        return seatRepository.findByStatus(
                SeatStatus.AVAILABLE);
    }

    // Get Available Seats by Venue
    public List<Seat> getAvailableSeatByVenue(Long venueId) {
        return seatRepository.findByVenueIdAndStatus(
                venueId,
                SeatStatus.AVAILABLE);
    }

    // Get Seat by ID
    public Seat getSeatById(Long id) {
        return seatRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Seat not found"));
    }

    // Update Seat
    public Seat updateSeat(Long id, Seat updatedSeat) {

        Seat seat = seatRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Seat not found"));

        seat.setSeatNumber(updatedSeat.getSeatNumber());
        seat.setSeatType(updatedSeat.getSeatType());

        return seatRepository.save(seat);
    }

    // Update Seat Status
    public Seat updateSeatStatus(Long id, SeatStatus status) {

        Seat seat = seatRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Seat not found"));

        seat.setStatus(status);

        return seatRepository.save(seat);
    }

    // Delete Seat
    public void deleteSeat(Long id) {

        if (!seatRepository.existsById(id)) {
            throw new RuntimeException("Seat not found");
        }

        seatRepository.deleteById(id);
    }
}

