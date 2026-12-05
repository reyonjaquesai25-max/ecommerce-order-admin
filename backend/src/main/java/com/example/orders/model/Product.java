package com.example.orders.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Getter @Setter
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long productId;
    @NotBlank @Size(max = 50)
    @Column(nullable = false, unique = true, length = 50)
    private String sku;
    @NotBlank @Size(max = 150)
    @Column(nullable = false, length = 150)
    private String productName;
    @NotNull
    @ManyToOne(optional = false) @JoinColumn(name = "category_id")
    private Category category;
    @NotNull @DecimalMin("0.01")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;
    @NotNull @Min(0)
    @Column(nullable = false)
    private Integer stockQuantity;
    @Size(max = 500)
    private String description;
    private boolean active = true;
}
