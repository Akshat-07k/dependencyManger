package com.example.demo.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class BuildController {
    @PostMapping("/buildProject")
    public ResponseEntity<String> buildProject(@RequestBody BuildRequest request) {
        if (request.folderPath() == null || request.folderPath().isBlank()) {
            return ResponseEntity.badRequest().body("Select a Maven project directory.");
        }
        try {
            Path directory = Path.of(request.folderPath()).toRealPath();
            if (!Files.isRegularFile(directory.resolve("pom.xml")) || !Files.isRegularFile(directory.resolve("mvnw.cmd"))) {
                return ResponseEntity.badRequest().body("The folder must contain pom.xml and mvnw.cmd.");
            }
            new ProcessBuilder("cmd.exe", "/d", "/c", "start cmd.exe /d /k .\\mvnw.cmd clean install -DskipTests=true")
                    .directory(directory.toFile()).start();
            return ResponseEntity.ok("Maven build started in a new window.");
        } catch (IOException | IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Cannot start build: " + e.getMessage());
        }
    }

    public record BuildRequest(String folderPath) {}
}
