package com.example.orders.controller;

import com.example.orders.model.*;
import com.example.orders.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/products") @RequiredArgsConstructor
public class ProductController {
    private final ProductService svc;
    @GetMapping public List<Product> all() { return svc.all(); }
    @GetMapping("/{id}") public Product get(@PathVariable Long id) { return svc.get(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Product create(@Valid @RequestBody Product e) { return svc.create(e); }
    @PutMapping("/{id}") public Product update(@PathVariable Long id, @Valid @RequestBody Product e) { return svc.update(id, e); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { svc.delete(id); }
}
