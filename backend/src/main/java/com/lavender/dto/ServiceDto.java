package com.lavender.dto;

public class ServiceDto {

    private Long id;
    private String name;
    private String description;
    private Double price;
    private Integer duration;
    private String image;
    private String category;

    public ServiceDto() {}
    public ServiceDto(Long id, String name, String description, Double price, Integer duration, String image, String category) {
        this.id = id; this.name = name; this.description = description; this.price = price;
        this.duration = duration; this.image = image; this.category = category;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
