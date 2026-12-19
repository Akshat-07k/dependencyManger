package com.example.demo.module;

import java.util.List;

public class Dependency {
    private String groupId;
    private String artifactId;
    private String version;
    private String scope;
    private List<Dependency> exclusions;

    public Dependency(String groupId, String artifactId) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = null;
        this.scope = null;
        this.exclusions = null;
    }
 
   
    public Dependency(String groupId, String artifactId, String version, String scope, List<Dependency> exclusions) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = version;
        this.scope = scope;
        this.exclusions = exclusions;
    }
 
    public Dependency (String groupId, String artifactId, String version, String scope) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = version;
        this.scope = scope;
        this.exclusions = null;
    }

    public Dependency (String groupId, String artifactId, String version) {
        this.groupId = groupId;
        this.artifactId = artifactId;
        this.version = version;
        this.scope = null;
        this.exclusions = null;
    }
    

 
    public List<Dependency> getExclusions() {
        return exclusions;
    }
 
    public void setExclusions(List<Dependency> exclusions) {
        this.exclusions = exclusions;
    }
 
    public Dependency() {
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
 
    @Override
    public String toString() {
        return "Dependency [groupId=" + groupId + ", artifactId=" + artifactId + ", version=" + version + "]";
    }
 
    public String getScope() {
        return scope;
    }
 
    public void setScope(String scope) {
        this.scope = scope;
    }
}
    