package com.example.orders.controller;

import com.example.orders.dto.Requests.*;
import com.example.orders.model.*;
import com.example.orders.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api") @RequiredArgsConstructor
public class OrderController {
    private final OrderService svc;

    @GetMapping("/dashboard") public Map<String, Object> dashboard() { return svc.dashboard(); }

    @GetMapping("/orders") public List<SalesOrder> orders() { return svc.list(); }
    @GetMapping("/orders/{id}") public SalesOrder order(@PathVariable Long id) { return svc.get(id); }
    @PostMapping("/orders") @ResponseStatus(HttpStatus.CREATED)
    public SalesOrder create(@Valid @RequestBody OrderReq r) { return svc.create(r); }
    @PutMapping("/orders/{id}")
    public SalesOrder update(@PathVariable Long id, @Valid @RequestBody CustomerReq r) { return svc.updateCustomer(id, r.customerId()); }
    @PutMapping("/orders/{id}/status")
    public SalesOrder status(@PathVariable Long id, @RequestParam OrderStatus status) { return svc.changeStatus(id, status); }
    @DeleteMapping("/orders/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { svc.delete(id); }

    @GetMapping("/order-items") public List<OrderItem> items() { return svc.items(); }
    @GetMapping("/order-items/{id}") public OrderItem item(@PathVariable Long id) { return svc.item(id); }
    @PostMapping("/order-items") @ResponseStatus(HttpStatus.CREATED)
    public OrderItem addItem(@Valid @RequestBody ItemReq r) { return svc.addItem(r); }
    @PutMapping("/order-items/{id}")
    public OrderItem updateItem(@PathVariable Long id, @Valid @RequestBody ItemReq r) { return svc.updateItem(id, r); }
    @DeleteMapping("/order-items/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(@PathVariable Long id) { svc.deleteItem(id); }
}
