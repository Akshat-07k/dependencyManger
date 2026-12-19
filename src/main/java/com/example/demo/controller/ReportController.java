package com.example.demo.controller;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.bind.annotation.*;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Paths;
import java.util.List;


import com.example.demo.module.ReportRequest;
import com.example.demo.module.DependencyData;

@RestController
@RequestMapping("/api")
public class ReportController {

    @PostMapping("/saveUpdateReport")
    public String saveUpdateReport(@RequestBody ReportRequest request) {
        String excelFilePath = Paths.get(request.getSaveFolderPath(), request.getFileName()).toString();

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Update Report");

            // ✅ Create Header Row
            Row headerRow = sheet.createRow(0);
            headerRow.createCell(0).setCellValue("GroupId");
            headerRow.createCell(1).setCellValue("ArtifactId");

            // ✅ Dynamically add POM file names as headers
            List<String> fileNames = request.getFileNames();
            for (int i = 0; i < fileNames.size(); i++) {
                headerRow.createCell(i + 2).setCellValue(fileNames.get(i));
            }

            // ✅ Add Dependency Data
            List<DependencyData> dependencies = request.getDependencies();
            for (int i = 0; i < dependencies.size(); i++) {
                Row row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(dependencies.get(i).getGroupId());
                row.createCell(1).setCellValue(dependencies.get(i).getArtifactId());

                for (int j = 0; j < dependencies.get(i).getVersions().size(); j++) {
                    row.createCell(j + 2).setCellValue(dependencies.get(i).getVersions().get(j)); // ✅ "olderVersion -> newVersion"
                }
            }

            // ✅ Auto-size Columns
            for (int i = 0; i < headerRow.getPhysicalNumberOfCells(); i++) {
                sheet.autoSizeColumn(i);
            }

            // ✅ Save Excel File
            try (FileOutputStream fileOut = new FileOutputStream(excelFilePath)) {
                workbook.write(fileOut);
            }

            return "Excel report saved at: " + excelFilePath;
        } catch (IOException e) {
            return "Error saving Excel report: " + e.getMessage();
        }
    }

    
}
