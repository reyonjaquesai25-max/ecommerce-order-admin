package com.example.orders.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Entity @Getter @Setter
public class SalesOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderId;
    @Column(nullable = false, unique = true, length = 40)
    private String orderNumber;
    @ManyToOne(optional = false) @JoinColumn(name = "customer_id")
    private Customer customer;
    @Column(nullable = false)
    private LocalDateTime orderDate = LocalDateTime.now();
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private OrderStatus orderStatus = OrderStatus.PENDING;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal subtotal = BigDecimal.ZERO;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal taxAmount = BigDecimal.ZERO;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal grandTotal = BigDecimal.ZERO;
    /** "STATUS|timestamp;STATUS|timestamp;..." keeps history without a 6th entity */
    @Column(columnDefinition = "TEXT")
    private String statusHistory = "";
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
}
