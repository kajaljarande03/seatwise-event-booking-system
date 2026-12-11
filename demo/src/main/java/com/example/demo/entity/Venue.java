package com.example.demo.entity;

import jakarta.persistence.*;
@Entity
@Table(name="venues")
public class Venue {
    @Id   
    @GeneratedValue(strategy = GenerationType.IDENTITY )
    private Long id;
    private String venueName;
    private String address;
    private String city;
    private Integer capacity;
    public  Long getId(){
        return id;
    }
    public void setId(Long id){
        this.id=id;
    }
    public String getVenueName(){
        return venueName;
    }
    public void setVenueName(String venueName){
        this.venueName=venueName;
    }
    public String getAddress(){
        return address;
    }
    public void setAddress(String address){
        this.address=address;
    }
    public String getCity(){
        return city;
    }
    public void setCity(String city){
        this.city=city;
    }
    public Integer getCapacity(){
        return capacity;
    }
    public void setCapacity(Integer capacity){
        this.capacity=capacity;
    }


    
}