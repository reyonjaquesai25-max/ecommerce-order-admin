package com.example.orders.controller;

import com.example.orders.model.*;
import com.example.orders.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/customers") @RequiredArgsConstructor
public class CustomerController {
    private final CustomerService svc;
    @GetMapping public List<Customer> all() { return svc.all(); }
    @GetMapping("/{id}") public Customer get(@PathVariable Long id) { return svc.get(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Customer create(@Valid @RequestBody Customer e) { return svc.create(e); }
    @PutMapping("/{id}") public Customer update(@PathVariable Long id, @Valid @RequestBody Customer e) { return svc.update(id, e); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { svc.delete(id); }
}
