package com.example.demo.controller;
import com.example.demo.entity.EventSeat;
import com.example.demo.service.EventSeatService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/events")
public class EventSeatController{
    private final EventSeatService eventSeatService;

    public EventSeatController(EventSeatService eventSeatService){
        this.eventSeatService=eventSeatService;
    }
    @PostMapping("/{eventId}/assign-seats")
    public ResponseEntity<List<EventSeat>> assignSeats(
        @PathVariable Long eventId,
        Authentication authentication){
            return ResponseEntity.ok(
                eventSeatService.assignSeatsToEvent(eventId)
            );
        }
        @GetMapping("/{eventId}/Seats")
        public ResponseEntity<List<EventSeat>> getEventSeats(
            @PathVariable Long eventId){
                return ResponseEntity.ok(
                    eventSeatService.getEventSeats(eventId)
                );
            }
            @GetMapping("/{eventId}/available-seats")
            public ResponseEntity<List<EventSeat>>getAvailableSeats(
                @PathVariable Long eventId){
                    return ResponseEntity.ok(
                        eventSeatService.getAvailableSeats(eventId)
                    );
                }
}
