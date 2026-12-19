package com.example.demo.module;

import java.util.List;

public class DependencyData {
    private String groupId;
    private String artifactId;
    private List<String> versions; //"oldVersion -> newVersion"

    public String getGroupId() { return groupId; }
    public void setGroupId(String groupId) { this.groupId = groupId; }

    public String getArtifactId() { return artifactId; }
    public void setArtifactId(String artifactId) { this.artifactId = artifactId; }

    public List<String> getVersions() { return versions; }
    public void setVersions(List<String> versions) { this.versions = versions; }
}
