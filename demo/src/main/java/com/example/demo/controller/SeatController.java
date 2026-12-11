package com.example.demo.controller;
import com.example.demo.entity.Seat;
import com.example.demo.service.SeatService;
import com.example.demo.entity.SeatStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.util.List;
@RestController 
@RequestMapping ("/api/seats")

public class SeatController {
    private final SeatService seatService;
    public SeatController(SeatService seatService){
        this.seatService=seatService;
    }
    @PostMapping 
    public ResponseEntity<Seat> createSeat(@RequestBody Seat seat){
        return ResponseEntity.ok(seatService.createSeat(seat));
    }
    @PostMapping("/generate/{venueId}")
    public ResponseEntity<String> generateSeats(
        @PathVariable Long venueId) {

    return ResponseEntity.ok(
            seatService.generateSeats(venueId)
    );
}
    @GetMapping 
    public ResponseEntity<List<Seat>>getAllSeats(){
        return ResponseEntity.ok(seatService.getAllSeats());
    }
    
    @GetMapping ("/available")
    public ResponseEntity<List<Seat>> getAvailableSeats(){
        return ResponseEntity.ok(seatService.getAvailaSeats());
    }
    @GetMapping ("/available/venue/{venueId}")
    public ResponseEntity<List<Seat>>getAvailableSeatsByVenue(
        @PathVariable Long venueId){
            return ResponseEntity.ok( 
                seatService.getAvailableSeatByVenue(venueId)
            );
        }

    @GetMapping("/{id}")
    public ResponseEntity<Seat> getSeatById(@PathVariable Long id) {
        return ResponseEntity.ok(seatService.getSeatById(id));
    }
    @PutMapping("/{id}")
    public ResponseEntity<Seat> updateSeat(
        @PathVariable Long id,
        @RequestBody Seat seat) {

    return ResponseEntity.ok(
            seatService.updateSeat(id, seat)
    );
}
@PutMapping ("/{id}/status")
public ResponseEntity<Seat>updateSeatStatus(
    @PathVariable Long id,
    @RequestParam SeatStatus status){
        return ResponseEntity.ok( 
            seatService.updateSeatStatus(id, status)
        );
    }
@DeleteMapping ("/{id}")
public ResponseEntity<String> deleteSeat(@PathVariable Long id){
    seatService.deleteSeat(id);
    return ResponseEntity.ok("Seat deleted successfully!");
}
}



