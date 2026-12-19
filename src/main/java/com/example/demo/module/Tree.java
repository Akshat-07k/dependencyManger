package com.example.demo.module;

import java.util.ArrayList;
import java.util.List;
 
public class Tree {
    private String groupId;
    private String artifactId;
    private String version; 

    private List<Tree> child = new ArrayList<>();
 
    public Tree(String artifactId) {
        this.artifactId = artifactId;
        this.groupId = null;
        this.version = null;
    }

    public Tree(Dependency dependency){
        this.artifactId = dependency.getArtifactId();
        this.version = dependency.getVersion();
        this.groupId = dependency.getGroupId();
    }
    public String getArtifactId() {
        return artifactId;
    }
    public void setArtifactId(String artifactId) {
        this.artifactId = artifactId;
    }
    public List<Tree> getChild() {
        return child;
    }
    public void setChild(Tree child) {
        this.child.add(child);
    }
    public String getGroupId() {
        return groupId;
    }
    public void setGroupId(String groupId) {
        this.groupId = groupId;
    }
    public String getVersion() {
        return version;
    }
    public void setVersion(String version) {
        this.version = version;
    }

}