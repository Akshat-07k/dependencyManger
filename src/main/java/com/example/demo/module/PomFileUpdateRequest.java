package com.example.demo.module;

import java.util.List;

public class PomFileUpdateRequest {
    private String filePath;
    private String pomVersion;
    private List<DependencyUpdate> dependencies;

    public String getFilePath() {
        return filePath;
    }

    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }

    public String getPomVersion() {
        return pomVersion;
    }

    public void setPomVersion(String pomVersion) {
        this.pomVersion = pomVersion;
    }

    public List<DependencyUpdate> getDependencies() {
        return dependencies;
    }

    public void setDependencies(List<DependencyUpdate> dependencies) {
        this.dependencies = dependencies;
    }
}