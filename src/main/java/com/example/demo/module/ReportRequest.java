package com.example.demo.module;

import java.util.List;

public class ReportRequest {
    private String saveFolderPath;
    private String fileName;
    private List<String> fileNames;
    private List<DependencyData> dependencies;

    public String getSaveFolderPath() { return saveFolderPath; }
    public void setSaveFolderPath(String saveFolderPath) { this.saveFolderPath = saveFolderPath; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public List<String> getFileNames() { return fileNames; }
    public void setFileNames(List<String> fileNames) { this.fileNames = fileNames; }

    public List<DependencyData> getDependencies() { return dependencies; }
    public void setDependencies(List<DependencyData> dependencies) { this.dependencies = dependencies; }
}
