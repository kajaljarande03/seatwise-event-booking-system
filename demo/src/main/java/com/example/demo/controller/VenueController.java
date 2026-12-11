package com.example.demo.controller;
import com.example.demo.entity.Venue;
import com.example.demo.service.VenueService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController 
@RequestMapping ("/api/venues")

public class VenueController {
    private final VenueService venueService;
    public VenueController(VenueService venueService){
        this.venueService=venueService;
    }
    @PostMapping 
    public ResponseEntity<Venue> craeteVenue(@RequestBody Venue venue){
        return ResponseEntity.ok(venueService.createVenue(venue));
    }
    @GetMapping 
    public ResponseEntity<List<Venue>>getAllEntity(){
        return ResponseEntity.ok(venueService.getAllVenues());
    }
    @GetMapping("/{id}")
    public ResponseEntity<Venue>getVenueById(@PathVariable  Long id){
        return venueService.getVenueById(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
    }
    @PutMapping("/{id}")
    public ResponseEntity<Venue> updateVenue(
        @PathVariable Long id,
        @RequestBody Venue venue) {

    return ResponseEntity.ok(
            venueService.updateVenue(id, venue)
    );
}
@DeleteMapping("/{id}")
public ResponseEntity<String> deleteVenue(@PathVariable Long id) {

    venueService.deleteVenue(id);

    return ResponseEntity.ok("Venue deleted successfully!");
}
}


    
