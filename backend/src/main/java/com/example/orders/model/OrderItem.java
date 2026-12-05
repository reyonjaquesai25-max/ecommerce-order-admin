package com.example.orders.model;

import com.fasterxml.jackson.annotation.*;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Getter @Setter
public class OrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderItemId;
    @JsonIgnore
    @ManyToOne(optional = false) @JoinColumn(name = "order_id")
    private SalesOrder order;
    @ManyToOne(optional = false) @JoinColumn(name = "product_id")
    private Product product;
    @Column(nullable = false) private Integer quantity;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal unitPrice;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal lineTotal;

    @JsonProperty("orderId")
    public Long getOrderId() { return order == null ? null : order.getOrderId(); }
}
