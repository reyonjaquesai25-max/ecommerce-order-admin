package com.example.orders.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public class Requests {
    public record ItemLine(@NotNull Long productId, @NotNull @Min(1) Integer quantity) {}
    public record OrderReq(@NotNull Long customerId, @PastOrPresent(message = "Order date cannot be in the future") LocalDate orderDate,
                           @NotEmpty @Valid List<ItemLine> items) {}
    public record CustomerReq(@NotNull Long customerId) {}
    public record ItemReq(@NotNull Long orderId, @NotNull Long productId, @NotNull @Min(1) Integer quantity) {}
}
