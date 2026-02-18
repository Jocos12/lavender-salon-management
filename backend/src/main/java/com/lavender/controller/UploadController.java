package com.lavender.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
public class UploadController {

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @PostMapping
    public ResponseEntity<UploadResponse> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "general") String folder) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        try {
            Path basePath = Paths.get(uploadDir, folder).toAbsolutePath().normalize();
            Files.createDirectories(basePath);

            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf("."))
                    : "";
            String filename = UUID.randomUUID() + extension;
            Path targetPath = basePath.resolve(filename);
            file.transferTo(targetPath.toFile());

            String url = "/uploads/" + folder + "/" + filename;
            return ResponseEntity.ok(new UploadResponse(url, filename));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    public record UploadResponse(String url, String filename) {}
}
