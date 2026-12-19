package com.example.demo.module;

import java.util.List;

public class DependencyManager {
    private String groupId;
    private String artifactId;
    private String version;
    private String latestVersion;
    private List<String> allVersions;


    public DependencyManager(){}

    public DependencyManager(String groupId, String artifactId){
        this.artifactId = artifactId;
        this.groupId = groupId;
    }

    public DependencyManager(String groupId, String artifactId, String version, String latestVersion) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = version;
        this.latestVersion = latestVersion;
    }

    public DependencyManager(String groupId, String artifactId, String version, String latestVersion, List<String> allVersions) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = version;
        this.latestVersion = latestVersion;
        this.allVersions = allVersions;
    }

    public DependencyManager(String groupId, String artifactId, String version) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = version;
    }

    public String getGroupId() {
        return groupId;
    }

    public void setGroupId(String groupId) {
        this.groupId = groupId;
    }

    public String getArtifactId() {
        return artifactId;
    }

    public void setArtifactId(String artifactId) {
        this.artifactId = artifactId;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getLatestVersion() {
        return latestVersion;
    }

    public void setLatestVersion(String latestVersion) {
        this.latestVersion = latestVersion;
    }

    public List<String> getAllVersions() {
        return allVersions;
    }

    public void setAllVersions(List<String> allVersions) {
        this.allVersions = allVersions;
    }

   
}