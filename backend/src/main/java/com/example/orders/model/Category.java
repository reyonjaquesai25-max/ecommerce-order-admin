package com.example.orders.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity @Getter @Setter
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long categoryId;
    @NotBlank @Size(max = 100)
    @Column(nullable = false, unique = true, length = 100)
    private String categoryName;
    @Size(max = 255)
    private String description;
    private boolean active = true;
}
