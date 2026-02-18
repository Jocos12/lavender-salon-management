package com.lavender.service;

import com.lavender.dto.ProductDto;
import com.lavender.entity.Product;
import com.lavender.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductDto> getAll() {
        return productRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    public ProductDto getById(Long id) {
        return productRepository.findById(id).map(this::toDto).orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public ProductDto create(ProductDto dto) {
        return toDto(productRepository.save(toEntity(dto)));
    }

    public ProductDto update(Long id, ProductDto dto) {
        Product p = productRepository.findById(id).orElseThrow();
        p.setName(dto.getName());
        p.setPrice(dto.getPrice());
        p.setImage(dto.getImage());
        p.setDescription(dto.getDescription());
        p.setDiscount(dto.getDiscount());
        return toDto(productRepository.save(p));
    }

    public void delete(Long id) {
        productRepository.deleteById(id);
    }

    private ProductDto toDto(Product p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setPrice(p.getPrice());
        dto.setImage(p.getImage());
        dto.setDescription(p.getDescription());
        dto.setDiscount(p.getDiscount());
        return dto;
    }

    private Product toEntity(ProductDto dto) {
        Product p = new Product();
        p.setName(dto.getName());
        p.setPrice(dto.getPrice());
        p.setImage(dto.getImage());
        p.setDescription(dto.getDescription());
        p.setDiscount(dto.getDiscount());
        return p;
    }
}
