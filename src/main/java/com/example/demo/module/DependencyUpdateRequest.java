package com.example.demo.module;

import java.util.List;

public class DependencyUpdateRequest {
    private String groupId;
    private String artifactId;
    private List<PomFileVersion> versions;

    public String getGroupId() { return groupId; }
    public void setGroupId(String groupId) { this.groupId = groupId; }

    public String getArtifactId() { return artifactId; }
    public void setArtifactId(String artifactId) { this.artifactId = artifactId; }

    public List<PomFileVersion> getVersions() { return versions; }
    public void setVersions(List<PomFileVersion> versions) { this.versions = versions; }
}