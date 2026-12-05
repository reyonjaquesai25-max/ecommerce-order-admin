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
public class ProductService {
    private final ProductRepository repo;
    private final CategoryRepository categories;
    private final OrderItemRepository orderItems;

    public List<Product> all() { return repo.findAll(); }
    public Product get(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product " + id + " not found"));
    }
    public Product create(Product p) { p.setProductId(null); p.setCategory(category(p)); return repo.save(p); }
    public Product update(Long id, Product in) {
        Product p = get(id);
        in.setCategory(category(in));
        BeanUtils.copyProperties(in, p, "productId");
        return repo.save(p);
    }
    public void delete(Long id) {
        Product p = get(id);
        if (orderItems.existsByProductProductId(id))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product is used by historical orders and cannot be deleted; mark it inactive instead");
        repo.delete(p);
    }
    private Category category(Product p) {
        Long id = p.getCategory().getCategoryId();
        return categories.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category " + id + " not found"));
    }
}
