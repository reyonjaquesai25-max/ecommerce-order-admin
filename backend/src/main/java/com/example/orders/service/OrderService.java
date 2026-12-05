package com.example.orders.service;

import com.example.orders.dto.Requests.*;
import com.example.orders.model.*;
import com.example.orders.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static com.example.orders.model.OrderStatus.*;

@Service @RequiredArgsConstructor @Transactional
public class OrderService {
    private final SalesOrderRepository orders;
    private final OrderItemRepository itemRepo;
    private final CustomerRepository customers;
    private final ProductRepository products;
    @Value("${app.tax-rate}") private BigDecimal taxRate;

    private static final Map<OrderStatus, Set<OrderStatus>> FLOW = Map.of(
        PENDING, EnumSet.of(CONFIRMED, CANCELLED),
        CONFIRMED, EnumSet.of(SHIPPED, CANCELLED),
        SHIPPED, EnumSet.of(DELIVERED),
        DELIVERED, EnumSet.noneOf(OrderStatus.class),
        CANCELLED, EnumSet.noneOf(OrderStatus.class));

    private static ResponseStatusException fail(HttpStatus s, String m) { return new ResponseStatusException(s, m); }

    // ---------- orders ----------
    @Transactional(readOnly = true)
    public List<SalesOrder> list() { return orders.findAllByOrderByOrderDateDesc(); }

    public SalesOrder get(Long id) {
        return orders.findById(id).orElseThrow(() -> fail(HttpStatus.NOT_FOUND, "Order " + id + " not found"));
    }

    public SalesOrder create(OrderReq req) {
        SalesOrder o = new SalesOrder();
        o.setCustomer(customer(req.customerId()));
        o.setOrderNumber("ORD-" + System.currentTimeMillis());
        if (req.orderDate() != null)
            o.setOrderDate(req.orderDate().equals(LocalDate.now()) ? LocalDateTime.now() : req.orderDate().atStartOfDay());
        req.items().forEach(l -> addLine(o, l.productId(), l.quantity()));
        log(o, PENDING);
        recalc(o);
        return orders.save(o);
    }

    public SalesOrder updateCustomer(Long id, Long customerId) {
        SalesOrder o = get(id);
        requirePending(o);
        o.setCustomer(customer(customerId));
        return o;
    }

    public SalesOrder changeStatus(Long id, OrderStatus next) {
        SalesOrder o = get(id);
        OrderStatus cur = o.getOrderStatus();
        if (!FLOW.get(cur).contains(next))
            throw fail(HttpStatus.CONFLICT, "Cannot change status from " + cur + " to " + next);
        if (next == CONFIRMED) {
            if (o.getItems().isEmpty()) throw fail(HttpStatus.BAD_REQUEST, "Order has no items");
            for (OrderItem i : o.getItems())
                if (i.getQuantity() > i.getProduct().getStockQuantity())
                    throw fail(HttpStatus.CONFLICT, "Insufficient stock for " + i.getProduct().getSku()
                        + ": available " + i.getProduct().getStockQuantity());
            o.getItems().forEach(i -> i.getProduct().setStockQuantity(i.getProduct().getStockQuantity() - i.getQuantity()));
        }
        if (next == CANCELLED && cur != PENDING)   // stock was reduced on confirmation -> restore it
            o.getItems().forEach(i -> i.getProduct().setStockQuantity(i.getProduct().getStockQuantity() + i.getQuantity()));
        o.setOrderStatus(next);
        log(o, next);
        return o;
    }

    public void delete(Long id) {
        SalesOrder o = get(id);
        if (o.getOrderStatus() != PENDING && o.getOrderStatus() != CANCELLED)
            throw fail(HttpStatus.CONFLICT, "Only PENDING or CANCELLED orders can be deleted");
        orders.delete(o);
    }

    // ---------- order items ----------
    @Transactional(readOnly = true)
    public List<OrderItem> items() { return itemRepo.findAll(); }

    public OrderItem item(Long id) {
        return itemRepo.findById(id).orElseThrow(() -> fail(HttpStatus.NOT_FOUND, "Order item " + id + " not found"));
    }

    public OrderItem addItem(ItemReq r) {
        SalesOrder o = get(r.orderId());
        requirePending(o);
        OrderItem it = addLine(o, r.productId(), r.quantity());
        recalc(o);
        orders.flush();
        return it;
    }

    public OrderItem updateItem(Long id, ItemReq r) {
        OrderItem it = item(id);
        SalesOrder o = it.getOrder();
        requirePending(o);
        if (!it.getProduct().getProductId().equals(r.productId()))
            throw fail(HttpStatus.BAD_REQUEST, "Product of a line cannot be changed; delete and re-add the line");
        if (r.quantity() > it.getProduct().getStockQuantity())
            throw fail(HttpStatus.BAD_REQUEST, "Insufficient stock for " + it.getProduct().getSku()
                + ": available " + it.getProduct().getStockQuantity());
        it.setQuantity(r.quantity());
        it.setLineTotal(it.getUnitPrice().multiply(BigDecimal.valueOf(r.quantity())).setScale(2, RoundingMode.HALF_UP));
        recalc(o);
        return it;
    }

    public void deleteItem(Long id) {
        OrderItem it = item(id);
        SalesOrder o = it.getOrder();
        requirePending(o);
        o.getItems().remove(it);
        recalc(o);
    }

    // ---------- dashboard ----------
    @Transactional(readOnly = true)
    public Map<String, Object> dashboard() {
        List<SalesOrder> all = orders.findAll();
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values())
            byStatus.put(s.name(), all.stream().filter(o -> o.getOrderStatus() == s).count());
        BigDecimal sales = all.stream().filter(o -> o.getOrderStatus() != CANCELLED)
            .map(SalesOrder::getGrandTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalOrders", all.size());
        m.put("salesTotal", sales);
        m.put("ordersByStatus", byStatus);
        m.put("productCount", products.count());
        m.put("customerCount", customers.count());
        m.put("lowStockProducts", products.findAll().stream().filter(p -> p.isActive() && p.getStockQuantity() < 10).count());
        m.put("recentOrders", orders.findTop5ByOrderByOrderDateDesc());
        return m;
    }

    // ---------- helpers ----------
    private Customer customer(Long id) {
        return customers.findById(id).orElseThrow(() -> fail(HttpStatus.BAD_REQUEST, "Customer " + id + " not found"));
    }

    private void requirePending(SalesOrder o) {
        if (o.getOrderStatus() != PENDING) throw fail(HttpStatus.CONFLICT, "Only PENDING orders can be modified");
    }

    private OrderItem addLine(SalesOrder o, Long productId, int qty) {
        Product p = products.findById(productId).orElseThrow(() -> fail(HttpStatus.BAD_REQUEST, "Product " + productId + " not found"));
        if (!p.isActive()) throw fail(HttpStatus.BAD_REQUEST, "Product " + p.getSku() + " is inactive");
        OrderItem it = o.getItems().stream().filter(i -> i.getProduct().getProductId().equals(productId)).findFirst().orElse(null);
        int total = qty + (it == null ? 0 : it.getQuantity());
        if (total > p.getStockQuantity())
            throw fail(HttpStatus.BAD_REQUEST, "Insufficient stock for " + p.getSku() + ": available " + p.getStockQuantity());
        if (it == null) {
            it = new OrderItem();
            it.setOrder(o); it.setProduct(p); it.setUnitPrice(p.getUnitPrice());
            o.getItems().add(it);
        }
        it.setQuantity(total);
        it.setLineTotal(it.getUnitPrice().multiply(BigDecimal.valueOf(total)).setScale(2, RoundingMode.HALF_UP));
        return it;
    }

    private void recalc(SalesOrder o) {
        BigDecimal sub = o.getItems().stream().map(OrderItem::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal tax = sub.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        o.setSubtotal(sub); o.setTaxAmount(tax); o.setGrandTotal(sub.add(tax));
    }

    private void log(SalesOrder o, OrderStatus s) {
        o.setStatusHistory(o.getStatusHistory() + s + "|" + LocalDateTime.now().withNano(0) + ";");
    }
}
