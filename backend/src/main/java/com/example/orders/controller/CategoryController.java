package com.example.orders.controller;

import com.example.orders.model.*;
import com.example.orders.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/categories") @RequiredArgsConstructor
public class CategoryController {
    private final CategoryService svc;
    @GetMapping public List<Category> all() { return svc.all(); }
    @GetMapping("/{id}") public Category get(@PathVariable Long id) { return svc.get(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Category create(@Valid @RequestBody Category e) { return svc.create(e); }
    @PutMapping("/{id}") public Category update(@PathVariable Long id, @Valid @RequestBody Category e) { return svc.update(id, e); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { svc.delete(id); }
}
