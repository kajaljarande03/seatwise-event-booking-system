package com.example.demo.controller;
import com.example.demo.entity.Event;
import com.example.demo.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/events")
public class EventController{
    private final EventService eventService;
    public EventController(EventService eventService){
        this.eventService=eventService;
    }
    @PostMapping
    public ResponseEntity<Event> createEvent(@RequestBody Event event) {
        return ResponseEntity.ok(eventService.createEvent(event));
    }
    @GetMapping
    public ResponseEntity<List<Event>>getAllEvents(){
        return ResponseEntity.ok(eventService.getAllEvents());
    }
    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id){
        return eventService.getEventById(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
    }
    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(
        @PathVariable Long id,
        @RequestBody Event event){
            return ResponseEntity.ok(eventService.updateEvent(id,event));
        }
        @DeleteMapping("/{id}")
        public ResponseEntity<String>deleteEvent(@PathVariable Long id){
            eventService.deleteEvent(id);
            return ResponseEntity.ok("Event deleted successfully!");
        }
    }