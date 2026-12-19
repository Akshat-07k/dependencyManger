package com.example.demo.Service;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.parser.Parser;
import org.jsoup.select.Elements;
import org.springframework.stereotype.Service;

import com.example.demo.module.Dependency;

@Service
public class UpdateFile {
 
    public String getFile(String path){
        path = path.replace("\"", "").trim();
        Path filePath = Paths.get(path);
        try {
            byte[] fileContent = Files.readAllBytes(filePath);
            String encodedFile = Base64.getEncoder().encodeToString(fileContent);
            return encodedFile; // Return as base64 string
        } catch (IOException e) {
            return null;
        }
    }
 
    public String getUpdatedFile(String filepath,List<String> dependencyString,List<String> version) {
        System.out.println(filepath);
        Path path = Paths.get(filepath); // get some Path
 
        int n = dependencyString.size();
       
        Map<String,String> m = new HashMap<>();
 
        for(int i=0;i<n;i++){
            m.put(dependencyString.get(i),version.get(i));
        }
 
       
        File file = path.toFile();  //path -> file
 
        if(!file.exists()) return null;
 
        try{
            String fileContent = Files.readString(path, StandardCharsets.UTF_8);    //get file in string
            Document  document = Jsoup.parse(fileContent,"UTF-8",Parser.xmlParser());    // parse to XML
           
            Element dependenciesElement = document.selectFirst("dependencies");
 
            for(Element dependency  : dependenciesElement.select("dependency")){
 
                Element groupIdElement = dependency.selectFirst("groupId");
                Element artifactIdElement = dependency.selectFirst("artifactId");
 
                if(groupIdElement!=null && artifactIdElement!= null){
                    String mapKey = groupIdElement.text() +":" +artifactIdElement.text();
                    if (m.containsKey(mapKey)) {
 
                        System.out.println("yes");
                       
                       
                        Element versionElement = dependency.selectFirst("version");
                        if (versionElement == null) {
                            versionElement = dependency.appendElement("version");
                        } else {
 
                            String versionVariable = versionElement.text();
                            if (versionVariable.startsWith("${") && versionVariable.endsWith("}")) {
                               
                                String propertyName = versionVariable.substring(2, versionVariable.length() - 1);
                                Element propertiesElement = document.selectFirst("properties");
                                System.out.println(propertyName);
 
                                Elements properties = propertiesElement!= null ? propertiesElement.children() : null;
 
                                if (properties != null) {
                                    System.out.println("yes2");
 
                                    for(Element property : properties){
                                        if(property.tagName().equals(propertyName)){
                                            Element propertyElement = property;
 
                                            String propertyValue = propertyElement.text();
                                            System.out.println(propertyValue+m.get(mapKey));
                           
                                            // Update the version with the resolved property value
 
                                            property.text(m.get(mapKey));
                           
                                            // Write the updated document back to the file
                                            try (FileWriter writer = new FileWriter(file)) {
                                                writer.write(document.outerHtml()); // Preserves XML format
                                            }
                                            return "true";
                                        }
                                    }
 
                                    System.out.println("Property not found: " + propertyName);
                                    return "false";
                                   
                                } else {
                                    System.out.println("<properties> section not found in the file.");
                                    return "false";
                                }
                            } else {
                                // Directly update the version if it's not a property reference
                                versionElement.text(m.get(mapKey));
                       
                                // Write the updated document back to the file
                                try (FileWriter writer = new FileWriter(file)) {
                                    writer.write(document.outerHtml()); // Preserves XML format
                                }
                            }
                        }
 
                    }
                }
            }
           
            return "true";
 
        }
        catch(Exception e){
            return "false";
        }
    }

    public boolean addDependency(Dependency dependency, boolean flag,String filePath){
 
        Path path = Paths.get(filePath);
 
        File file = path.toFile();
        if(!file.exists())return false;
 
        try{
            String fileContent = Files.readString(path,StandardCharsets.UTF_8);
            Document document = Jsoup.parse(fileContent,"UTF-8",Parser.xmlParser());
           
            Element groupIdElement = document.createElement("groupId");
            Element artifactElement = document.createElement("artifactId");
            Element versionElement = document.createElement("version");
            Element scopeElement = document.createElement("scope");
 
            groupIdElement.text(dependency.getGroupId());
            artifactElement.text(dependency.getArtifactId());
            versionElement.text(dependency.getVersion());
            scopeElement.text(dependency.getScope());
 
            Element dependencyElement = document.createElement("dependency");
           
            dependencyElement.appendChild(groupIdElement);
            dependencyElement.appendChild(artifactElement);
            if(!dependency.getVersion().isEmpty()){
                dependencyElement.appendChild(versionElement);
            }
            if(!dependency.getScope().isEmpty()){
                dependencyElement.appendChild(scopeElement);
            }
 
           
 
           
            if(flag){
                Element dependencyManagementElement = document.selectFirst("dependencyManagement");
                if(dependencyManagementElement == null){
                    dependencyManagementElement = document.createElement("dependencyManagement");
                    Element ProjectElement = document.selectFirst("project");
                    Element dependenciesElement = document.createElement("dependencies");
                    dependenciesElement.appendChild(dependencyElement);            
                    dependencyManagementElement.appendChild(dependenciesElement);
                    ProjectElement.appendChild(dependencyManagementElement);
                   
 
                }
                else{
 
                    Element dependenciesElement = dependencyManagementElement.selectFirst("dependencies");
 
                        dependenciesElement.appendChild(dependencyElement);            
 
                }
 
               
               
            }
            else{
                Element dependenciesElement = document.selectFirst("dependencies:not(dependencyManagement > dependencies)");
                if(dependenciesElement == null){
                    Element ProjectElement = document.selectFirst("project");
                    dependenciesElement = document.createElement("dependencies");
                    dependenciesElement.appendChild(dependencyElement);
                    ProjectElement.appendChild(dependenciesElement);
                }else{
                    dependenciesElement.appendChild(dependencyElement);
                   
                }
            }
 
            try(FileWriter writer = new FileWriter(file)){
                writer.write(document.outerHtml());
            }
 
            return true;
 
        }
        catch(Exception e ){
            System.out.println(e);
            return false;
        }
 
    }

    public String addExclusion(List<Dependency> listDep, boolean flag,String filePath) {
 
        Dependency selectedDep = listDep.get(0);
        Dependency exclusionDep = listDep.get(1);
       
 
        Path path = Paths.get(filePath);
        File file = path.toFile();
        if(!file.exists()) return " file not exist";
 
        try{
            String fileContent = Files.readString(path,StandardCharsets.UTF_8);
            Document document = Jsoup.parse(fileContent,"UTF-8",Parser.xmlParser());
           
            Element dependenciesElement;
        if(flag){
            dependenciesElement = document.selectFirst("dependencyManagement > dependencies");
        }
        else{
            dependenciesElement = document.selectFirst("dependencies:not(dependencyManagement > dependencies)");
        }
       
        for(Element dependency : dependenciesElement.select("dependency")){
 
            Element groupIdElement = dependency.selectFirst("groupId");
            Element artifactIdElement = dependency.selectFirst("artifactId");
 
            if(groupIdElement.text().equals(selectedDep.getGroupId()) && artifactIdElement.text().equals(selectedDep.getArtifactId())){
                Element exclusionsElement = dependency.selectFirst("exclusions");
                if(exclusionsElement == null){
                    exclusionsElement = document.createElement("exclusions");
                    dependency.appendChild(exclusionsElement);
                }
               
                Element tempGroupIdElement = document.createElement("groupId");
                Element tempArtifactIdElement = document.createElement("artifactId");
                Element tempVersionElement = document.createElement("version");
                tempGroupIdElement.text(exclusionDep.getGroupId());
                tempArtifactIdElement.text(exclusionDep.getArtifactId());
               
                boolean versionFlag = false;
                if(exclusionDep.getVersion()!=null){
                    versionFlag = true;
                    tempVersionElement.text(exclusionDep.getVersion());
                }
 
                Element exclusionElement = document.createElement("exclusion");
                // exclusionElement.appendChildren(3,);
                exclusionElement.appendChild(tempGroupIdElement);
                exclusionElement.appendChild(tempArtifactIdElement);
                if(versionFlag)
                exclusionElement.appendChild(tempVersionElement);
 
                exclusionsElement.appendChild(exclusionElement);
 
 
                try(FileWriter writer = new FileWriter(file)){
                    writer.write(document.outerHtml());
                }
 
                return "Exclusion Added ";
 
            }
        }
        return "not found ";
 
 
        }
        catch(Exception e){
            return e.getMessage();
        }
 
    }
   
}
