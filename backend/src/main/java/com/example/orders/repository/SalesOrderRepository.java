package com.example.orders.repository;

import com.example.orders.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    List<SalesOrder> findAllByOrderByOrderDateDesc();
    List<SalesOrder> findTop5ByOrderByOrderDateDesc();
}
