package com.example.orders.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity @Getter @Setter
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long customerId;
    @NotBlank @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    private String customerCode;
    @NotBlank @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String fullName;
    @NotBlank @Email @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String email;
    @NotBlank @Pattern(regexp = "^[0-9+\\- ]{7,15}$", message = "must be 7-15 digits")
    @Column(nullable = false, length = 20)
    private String phone;
    @Size(max = 255)
    private String billingAddress;
    @Size(max = 255)
    private String shippingAddress;
}
