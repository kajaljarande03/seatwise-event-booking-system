package com.example.demo.entity;
import jakarta.persistence.*;
@Entity
@Table(name ="seats")

public class Seat {
    @Id  
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String seatNumber;
    private String seatType;
    @Enumerated(EnumType.STRING)
    private SeatStatus status = SeatStatus.AVAILABLE;
    @ManyToOne 
    @JoinColumn (name="venue_id",nullable = false)
    private Venue venue;
    public Long getId(){
        return id;
    }
    public void setId(Long id){
        this.id=id;
    }
    public String getSeatNumber(){
        return seatNumber;
    }
    public void setSeatNumber(String seatNumber){
        this.seatNumber=seatNumber;
    }
    public String getSeatType(){
        return seatType;
    }
    public void setSeatType(String seatType){
        this.seatType=seatType;
    }
    public Venue getVenue(){
        return venue;
    }
    public void setVenue(Venue venue){
        this.venue=venue;
    }
    public SeatStatus getStatus() {
        return status;
    }
    public void setStatus(SeatStatus status) {
        this.status = status;
    }
}
