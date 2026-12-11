
package com.example.demo.service;

import com.example.demo.entity.Event;
import com.example.demo.entity.Venue;
import com.example.demo.repository.EventRepository;
import com.example.demo.repository.VenueRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;

    public EventService(
            EventRepository eventRepository,
            VenueRepository venueRepository) {

        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
    }

    // Add Event
    public Event createEvent(Event event) {

        if (event.getVenue() == null || event.getVenue().getId() == null) {
            throw new RuntimeException("Please select a valid venue");
        }

        Long venueId = event.getVenue().getId();

        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() -> new RuntimeException("Venue not found"));

        event.setVenue(venue);

        return eventRepository.save(event);
    }

    // Get All Events
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    // Get Event By ID
    public Optional<Event> getEventById(Long id) {
        return eventRepository.findById(id);
    }

    // Update Event
    public Event updateEvent(Long id, Event updatedEvent) {

        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        event.setEventName(updatedEvent.getEventName());
        event.setDescription(updatedEvent.getDescription());
        event.setCategory(updatedEvent.getCategory());
        event.setEventDate(updatedEvent.getEventDate());
        event.setEventTime(updatedEvent.getEventTime());
        event.setLocation(updatedEvent.getLocation());
        event.setPrice(updatedEvent.getPrice());
        event.setTotalSeats(updatedEvent.getTotalSeats());

        if (updatedEvent.getVenue() != null &&
                updatedEvent.getVenue().getId() != null) {

            Long venueId = updatedEvent.getVenue().getId();

            Venue venue = venueRepository.findById(venueId)
                    .orElseThrow(() -> new RuntimeException("Venue not found"));

            event.setVenue(venue);
        }

        return eventRepository.save(event);
    }

    // Delete Event
    public void deleteEvent(Long id) {

        if (!eventRepository.existsById(id)) {
            throw new RuntimeException("Event not found");
        }

        eventRepository.deleteById(id);
    }
}
