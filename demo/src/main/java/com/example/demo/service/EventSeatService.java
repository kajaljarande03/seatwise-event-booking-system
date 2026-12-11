
package com.example.demo.service;

import com.example.demo.entity.Event;
import com.example.demo.entity.EventSeat;
import com.example.demo.entity.Seat;
import com.example.demo.entity.SeatStatus;

import com.example.demo.repository.EventRepository;
import com.example.demo.repository.EventSeatRepository;
import com.example.demo.repository.SeatRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventSeatService {

    private final EventSeatRepository eventSeatRepository;
    private final EventRepository eventRepository;
    private final SeatRepository seatRepository;

    public EventSeatService(
            EventSeatRepository eventSeatRepository,
            EventRepository eventRepository,
            SeatRepository seatRepository) {

        this.eventSeatRepository = eventSeatRepository;
        this.eventRepository = eventRepository;
        this.seatRepository = seatRepository;
    }

    @Transactional
    public List<EventSeat> assignSeatsToEvent(Long eventId) {

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() ->
                        new RuntimeException("Event not found"));

        List<Seat> seats = seatRepository.findByVenueId(
                event.getVenue().getId()
        );

        List<EventSeat> newEventSeats = seats.stream()
                .filter(seat -> !eventSeatRepository
                        .existsByEventIdAndSeatId(
                                eventId,
                                seat.getId()
                        ))
                .map(seat -> {
                    EventSeat eventSeat = new EventSeat();
                    eventSeat.setEvent(event);
                    eventSeat.setSeat(seat);
                    eventSeat.setStatus(SeatStatus.AVAILABLE);
                    return eventSeat;
                })
                .toList();

        return eventSeatRepository.saveAll(newEventSeats);
    }

    public List<EventSeat> getEventSeats(Long eventId) {

        return eventSeatRepository.findByEventId(eventId);
    }

    public List<EventSeat> getAvailableSeats(Long eventId) {

        return eventSeatRepository.findByEventIdAndStatus(
                eventId,
                SeatStatus.AVAILABLE
        );
    }
}

