package com.example.demo.controller;


import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000", allowedHeaders = "*")
public class SaveExcelFile {

    @PostMapping("/saveExcelFile")
    public String saveExcelFile(@RequestParam("file") MultipartFile file,
                                @RequestParam("directoryPath") String directoryPath) {
        try {
            File saveDirectory = new File(directoryPath);

            if (!saveDirectory.exists() || !saveDirectory.isDirectory()) {
                return "Error: Target directory does not exist.";
            }

            // Save the file in the directory
            File savedFile = new File(saveDirectory, file.getOriginalFilename());
            try (FileOutputStream fos = new FileOutputStream(savedFile)) {
                fos.write(file.getBytes());
            }

            return "File saved successfully: " + savedFile.getAbsolutePath();
        } catch (IOException e) {
            return "Failed to save file: " + e.getMessage();
        }
    }
}

