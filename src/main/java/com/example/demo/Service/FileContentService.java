package com.example.demo.Service;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
 
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.module.Dependency;
import com.example.demo.module.FileModel;
import com.example.demo.module.Parent;
 

 
@Service
public class FileContentService {
 
 
    public FileModel getFileContent(MultipartFile file) {
        if(file.isEmpty()) throw new IllegalArgumentException("File is empty. Please upload a valid file.");
 
        FileModel fileModel = new FileModel();
       
        try{
           
            InputStream inputStream = file.getInputStream();
            if(inputStream==null)throw new RuntimeException("File input stream is null");
           
            Document document = Jsoup.parse(inputStream,"UTF-8","");//XML to DOM
 
            Map<String, String> m = new HashMap<>();
            for (Element element : document.select("properties > *")) {
                String tagName = element.tagName();
                String value = element.text();
                m.put(tagName, value);
            }
 
            Element artifactIdElement = document.selectFirst("project > artifactId");
            Element fileVersionElement =  document.selectFirst("project > version");
            String tempString = artifactIdElement != null ? artifactIdElement.text() : "";
            // tempString += fileVersionElement != null ? "("+fileVersionElement.text()+")" : "";    
            fileModel.setArtifactId(tempString);
 
            Element parentElement = document.selectFirst("parent");
            if(parentElement != null){
                Parent parent = new Parent();
               
                Element parElementartifactId = parentElement.selectFirst("artifactId ");
                Element parElementgroupId = parentElement.selectFirst("groupId ");
                Element parElementversion = parentElement.selectFirst("version ");
 
                parent.setArtifactId(parElementartifactId!=null ?parElementartifactId.text():"");
                parent.setGroupId(parElementgroupId!=null ?parElementgroupId.text():"");
                parent.setVersion(parElementversion!=null ?parElementversion.text():"");
 
                fileModel.setParent(parent);
                fileModel.setVersion(parElementversion!= null ?parElementversion.text():"");
 
            }
            else{
                Element versionElement = document.selectFirst("version");
                fileModel.setParent(null);
                fileModel.setVersion(versionElement != null ? versionElement.text() : "");
            }
 
            //OWN DEPENDENCY
 
            Element dependencyManagementElement = document.selectFirst("dependencyManagement");
            if(dependencyManagementElement != null){
 
                Element dependenciesElement = dependencyManagementElement.selectFirst("dependencies");
 
                List<Dependency> temp = extractDependencies(dependenciesElement,m);
                
                fileModel.setDependencies(temp);
            }
            else{
                //empty dependency Element which is given to children
            }
 
            // WIll get from parent cause not in management tags
            Element dependenciesElement = document.selectFirst("dependencies:not(dependencyManagement > dependencies)");
            if(dependenciesElement != null){
 
                List<Dependency> temp = extractDependencies(dependenciesElement,m);
                fileModel.setDependenciesFromParent(temp);
            }else{
                //possibly a parent pom.
            }
        }
        catch(Exception e){
            throw new RuntimeException("Error reading file content", e);
        }
       
 
        return fileModel;
    }
 
    private List<Dependency> extractDependencies(Element dependenciesElement, Map<String, String> versionMap) {
        List<Dependency> dependencies = new ArrayList<>();
        if (dependenciesElement != null) {
            for (Element dependencyElement : dependenciesElement.select("dependency")) {
                Element groupIdElement = dependencyElement.selectFirst("groupId");
                Element artifactIdElement = dependencyElement.selectFirst("artifactId");
                Element versionElement = dependencyElement.selectFirst("version");
                Element scopeElement = dependencyElement.selectFirst("scope");
                Element excludeElement = dependencyElement.selectFirst("exclusions");
   
                Dependency dependency = new Dependency();
                dependency.setArtifactId(artifactIdElement != null ? artifactIdElement.text() : "");
                dependency.setGroupId(groupIdElement != null ? groupIdElement.text() : "");
                dependency.setScope(scopeElement != null ? scopeElement.text() : "");
   
                if (versionElement != null) {
                    String versionText = versionElement.text();
                    if (versionText.startsWith("${") && versionText.endsWith("}")) {
                        // Extract the key inside "${}" and look it up in the map
                        String key = versionText.substring(2, versionText.length() - 1);
                        dependency.setVersion(versionMap.getOrDefault(key, versionText));
                    } else {
                        dependency.setVersion(versionText); // Use the explicit version
                    }
                } else {
                    dependency.setVersion(null); // No version available
                }
 
                if(excludeElement != null){
                    List<Dependency> tempo = new ArrayList<>();
                    for(Element exclusionElement : excludeElement.select("exclusion")){
 
                        Element exclusionArtifactIdElement = exclusionElement.selectFirst("artifactId");
                        Element exclusionGroupIdElement = exclusionElement.selectFirst("groupId");
                        Element exclusionVersionElement = exclusionElement.selectFirst("version");
 
                        String excludeArtifactId = exclusionArtifactIdElement != null ? exclusionArtifactIdElement.text() : "";
                        String excludeGroupId = exclusionGroupIdElement != null ? exclusionGroupIdElement.text() : "";
                        String excludeVersion = exclusionVersionElement != null ? exclusionVersionElement.text() : "";
 
                        Dependency depTemp= new Dependency(excludeGroupId,excludeArtifactId,excludeVersion);
                        tempo.add(depTemp);
                    }
                    dependency.setExclusions(tempo);
                }
   
                dependencies.add(dependency);
            }
        }
        return dependencies;
    }
   
   
}