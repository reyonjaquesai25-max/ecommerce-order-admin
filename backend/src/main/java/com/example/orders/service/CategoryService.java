package com.example.orders.service;

import com.example.orders.model.*;
import com.example.orders.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service @RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository repo;
    public List<Category> all() { return repo.findAll(); }
    public Category get(Long id) { return repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category " + id + " not found")); }
    public Category create(Category e) { e.setCategoryId(null); return repo.save(e); }
    public Category update(Long id, Category in) { Category e = get(id); BeanUtils.copyProperties(in, e, "categoryId"); return repo.save(e); }
    public void delete(Long id) { repo.delete(get(id)); }
}
