
package com.example.demo.dto;

import com.example.demo.entity.Booking;
import com.example.demo.entity.Event;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

public class BookingResponse {

    private Long id;
    private LocalDateTime bookingDate;
    private String status;

    // Customer Details
    private String customerName;
    private String customerEmail;
    private String customerPhone;

    // Seat Details
    private String seatNumber;
    private String seatType;
    private String venueName;

    // Event Details
    private String eventName;
    private String category;
    private LocalDate eventDate;
    private LocalTime eventTime;
    private String location;
    private Double price;

    // Payment Details
    private String paymentMethod;

    public BookingResponse(Booking booking) {

        this.id = booking.getId();
        this.bookingDate = booking.getBookingDate();

        this.status = booking.getStatus() != null
                ? booking.getStatus().name()
                : "CONFIRMED";

        // Customer Details
        if (booking.getUser() != null) {
            this.customerName = booking.getUser().getFullName();
            this.customerEmail = booking.getUser().getEmail();
            this.customerPhone = booking.getUser().getPhoneNumber();
        }

        // Seat Details
        if (booking.getSeat() != null) {
            this.seatNumber = booking.getSeat().getSeatNumber();
            this.seatType = booking.getSeat().getSeatType();

            if (booking.getSeat().getVenue() != null) {
                this.venueName =
                        booking.getSeat().getVenue().getVenueName();
            }
        }

        // Event Details
        Event event = booking.getEvent();

        if (event != null) {
            this.eventName = event.getEventName();
            this.category = event.getCategory();
            this.eventDate = event.getEventDate();
            this.eventTime = event.getEventTime();
            this.location = event.getLocation();
            this.price = event.getPrice();

            if (this.venueName == null && event.getVenue() != null) {
                this.venueName = event.getVenue().getVenueName();
            }
        }

        // Payment Details
        this.paymentMethod = booking.getPaymentMethod();
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getBookingDate() {
        return bookingDate;
    }

    public String getStatus() {
        return status;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public String getSeatType() {
        return seatType;
    }

    public String getVenueName() {
        return venueName;
    }

    public String getEventName() {
        return eventName;
    }

    public String getCategory() {
        return category;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public LocalTime getEventTime() {
        return eventTime;
    }

    public String getLocation() {
        return location;
    }

    public Double getPrice() {
        return price;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }
}






