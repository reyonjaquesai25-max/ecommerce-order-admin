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
public class CustomerService {
    private final CustomerRepository repo;
    public List<Customer> all() { return repo.findAll(); }
    public Customer get(Long id) { return repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer " + id + " not found")); }
    public Customer create(Customer e) { e.setCustomerId(null); return repo.save(e); }
    public Customer update(Long id, Customer in) { Customer e = get(id); BeanUtils.copyProperties(in, e, "customerId"); return repo.save(e); }
    public void delete(Long id) { repo.delete(get(id)); }
}
