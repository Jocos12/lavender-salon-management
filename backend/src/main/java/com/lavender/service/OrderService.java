package com.lavender.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lavender.dto.OrderDto;
import com.lavender.dto.OrderRequest;
import com.lavender.entity.Order;
import com.lavender.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public OrderDto create(OrderRequest request) {
        String itemsJson;
        try {
            itemsJson = objectMapper.writeValueAsString(request.getItems());
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Invalid order items");
        }

        Order order = new Order();
        order.setName(request.getName());
        order.setEmail(request.getEmail());
        order.setPhone(request.getPhone());
        order.setItemsJson(itemsJson);
        order.setTotal(request.getTotal());

        order = orderRepository.save(order);
        return toDto(order);
    }

    public OrderDto getById(Long id) {
        return orderRepository.findById(id).map(this::toDto).orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public List<OrderDto> getAll() {
        return orderRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    private OrderDto toDto(Order o) {
        Object items = null;
        if (o.getItemsJson() != null) {
            try {
                items = objectMapper.readValue(o.getItemsJson(), Object.class);
            } catch (JsonProcessingException e) {
                items = o.getItemsJson();
            }
        }
        OrderDto dto = new OrderDto();
        dto.setId(o.getId());
        dto.setName(o.getName());
        dto.setEmail(o.getEmail());
        dto.setPhone(o.getPhone());
        dto.setItems(items);
        dto.setTotal(o.getTotal());
        dto.setCreatedAt(o.getCreatedAt() != null ? o.getCreatedAt().toString() : null);
        return dto;
    }
}
