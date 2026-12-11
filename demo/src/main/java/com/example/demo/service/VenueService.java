package com.example.demo.service;

import com.example.demo.entity.Venue;
import com.example.demo.repository.VenueRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class VenueService {

    private final VenueRepository venueRepository;

    public VenueService(VenueRepository venueRepository) {
        this.venueRepository = venueRepository;
    }

    public Venue createVenue(Venue venue) {
        return venueRepository.save(venue);
    }

    public List<Venue> getAllVenues() {
        return venueRepository.findAll();
    }

    public Optional<Venue> getVenueById(Long id) {
        return venueRepository.findById(id);
    }
    public Venue updateVenue(Long id,Venue updateVenue){
        Venue venue=venueRepository.findById(id)
        .orElseThrow(()-> new RuntimeException("Venue not found"));

        venue.setVenueName(updateVenue.getVenueName());
        venue.setAddress(updateVenue.getAddress());
        venue.setCity(updateVenue.getCity());
        venue.setCapacity(updateVenue.getCapacity());
        return venueRepository.save(venue);
    }
    public void deleteVenue(Long id){
        if(!venueRepository.existsById(id)){
            throw new RuntimeException("Venue not found");
        }
        venueRepository.deleteById(id);
    }
}
