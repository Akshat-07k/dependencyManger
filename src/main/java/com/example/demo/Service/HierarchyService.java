package com.example.demo.Service;
 
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
 
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.module.Dependency;
import com.example.demo.module.FileModel;
import com.example.demo.module.Parent;
import com.example.demo.module.Tree;
 

 


@Service
public class HierarchyService {

    @Autowired
    private FileContentService fileContentService;

    public List<Tree> getHierarchy(List<FileModel> list) {

        List<Tree> root = new ArrayList<>();
        int length = list.size();
        Map<String,Tree> m = new HashMap<>();

        // STEP1 ( Creating node for every file)
        for(int i=0;i<length;i++){
            Tree node = new Tree(list.get(i).getArtifactId()+":"+list.get(i).getVersion());
            m.put(list.get(i).getArtifactId()+":"+list.get(i).getVersion(), node);
        }

        System.out.println("_________________");

        // STEP2 ( get you self set in parent's list of child)
        for(int i=0;i<length;i++){
            String key = list.get(i).getParent() != null ? list.get(i).getParent().getArtifactId() : null;
            if(key != null){
                key += ":";
                key += list.get(i).getParent() != null ? list.get(i).getParent().getVersion() : "";
            }

            // case a root node (main pom)
            if(key == null){root.add(m.get(list.get(i).getArtifactId()+":"+list.get(i).getVersion()));}

            else{
                //Child File
                //get yourself attached in parent child list
                if(m.containsKey(key)){
                    Tree parent = m.get(key);
                    parent.setChild(m.get( list.get(i).getArtifactId() +":"+list.get(i).getVersion() ));
                }
                //orphan File
                else{
                    root.add(m.get(list.get(i).getArtifactId() +":"+list.get(i).getVersion()));
                }
            }
        }


        return root;

    }

    public Tree dependencyTree(MultipartFile file) {

        if(file.isEmpty()) throw new IllegalArgumentException("File is empty. Please upload a valid file.");
        try{
            FileModel fileModel = fileContentService.getFileContent(file);
            return buildDependencyTree(fileModel);

        }
        catch(Exception e){
            throw new RuntimeException("Error reading file content", e);
        }

    }

private List<Dependency> extractDependencies(Element dependenciesElement, Map<String, String> versionMap) {

        List<Dependency> dependencies = new ArrayList<>();

        if (dependenciesElement != null) {
            for (Element dependencyElement : dependenciesElement.select("dependency")) {

                Element groupIdElement = dependencyElement.selectFirst("groupId");
                Element artifactIdElement = dependencyElement.selectFirst("artifactId");
                Element versionElement = dependencyElement.selectFirst("version");
                Element scopeElement = dependencyElement.selectFirst("scope");
                Element exclusionsElement = dependencyElement.selectFirst("exclusions");

                Dependency dependency = new Dependency();
                dependency.setArtifactId(artifactIdElement != null ? artifactIdElement.text() : "");
                dependency.setGroupId(groupIdElement != null ? groupIdElement.text() : "");
                dependency.setScope(scopeElement != null ? scopeElement.text() : "");

                if (versionElement != null) {
                    String versionText = versionElement.text();
                    if (versionText.startsWith("${") && versionText.endsWith("}")) {
                        String key = versionText.substring(2, versionText.length() - 1);
                        dependency.setVersion(versionMap.getOrDefault(key, versionText));
                    } else {
                        dependency.setVersion(versionText); 
                    }
                } else {
                    dependency.setVersion(null); // No version available
                }

                // Parse exclusions if present
                List<Dependency> exclusions = new ArrayList<>();
                if (exclusionsElement != null) {
                    for (Element exclusionElement : exclusionsElement.select("exclusion")) {
                        Element excludedGroupId = exclusionElement.selectFirst("groupId");
                        Element excludedArtifactId = exclusionElement.selectFirst("artifactId");
                        Dependency exclusion = new Dependency();
                        exclusion.setGroupId(excludedGroupId != null ? excludedGroupId.text() : "");
                        exclusion.setArtifactId(excludedArtifactId != null ? excludedArtifactId.text() : "");
                        exclusions.add(exclusion);
                    }
                }
                dependency.setExclusions(exclusions); 

                dependencies.add(dependency);
            }
        }
        return dependencies;
    }

public Tree buildDependencyTree(FileModel fileModel) {
    Tree root = new Tree(fileModel.getArtifactId());
    Set<String> visited = ConcurrentHashMap.newKeySet(); 
    ExecutorService executorService = Executors.newFixedThreadPool(10); 

    List<Future<?>> futures = new ArrayList<>();

    if (fileModel.getDependencies() != null) {
        for (Dependency dependency : fileModel.getDependencies()) {
            List<Dependency> exclusion = dependency.getExclusions();
            futures.add(executorService.submit(() -> buildTreeRecursive(root, dependency, visited,exclusion)));
        }
    }
    if (fileModel.getDependenciesFromParent() != null) {
        for (Dependency dependency : fileModel.getDependenciesFromParent()) {
            List<Dependency> exclusion = dependency.getExclusions();
            futures.add(executorService.submit(() -> buildTreeRecursive(root, dependency, visited,exclusion)));
        }
    }
    
    for (Future<?> future : futures) {
        try {
            future.get();
        } catch (InterruptedException | ExecutionException e) {
            System.err.println("Error building dependency tree: " + e.getMessage());
        }
    }

    executorService.shutdown();

    return root;
}

private void buildTreeRecursive(Tree parent, Dependency dependency, Set<String> visited, List<Dependency> exclusionMain) {
    if (visited.contains(dependency.getArtifactId()+":"+dependency.getVersion())) {
        return; // Avoid infinite loops due to circular dependencies
    }
    visited.add(dependency.getArtifactId()+":"+dependency.getVersion());

    Tree childNode = new Tree(dependency); // Creating node
    parent.setChild(childNode); // Setting yourself as child

    List<Dependency> transitiveDependencies = fetchDependenciesFromRepo(dependency);

    List<Future<?>> futures = new ArrayList<>();
    ExecutorService executorService = Executors.newFixedThreadPool(5); 

    for (Dependency transitiveDependency : transitiveDependencies) {
        boolean flag= true;
        List<Dependency> temp = dependency.getExclusions();
        if(temp != null){
            for(int i=0;i<temp.size();i++){

                if(temp.get(i).getArtifactId().equals(transitiveDependency.getArtifactId())
                && temp.get(i).getGroupId().equals(transitiveDependency.getGroupId())
                ){
                //     System.out.println();
                //     System.out.println(" ! Exclusion detected : "+transitiveDependency.getArtifactId()+" ! ");
                    flag = false;
                    break;
                }
            }
            if(flag)
            for(Dependency dep : exclusionMain){
                if(dep.getArtifactId().equals(transitiveDependency.getArtifactId()) && dep.getGroupId().equals(transitiveDependency.getGroupId())){
                    // System.out.println();
                    // System.out.println(" ! Exclusion detected : "+transitiveDependency.getArtifactId()+" ! ");
                    flag = false;
                    break;
                }
            }
        }

        if(flag)
        futures.add((Future<?>) executorService.submit(() -> buildTreeRecursive(childNode, transitiveDependency, visited,exclusionMain)));
    }

    for (Future<?> future : futures) {
        try{
            future.get();
        }catch (InterruptedException | ExecutionException e) {
            System.err.println("Error processing transitive dependency: " + e.getMessage());
        }
    }

    executorService.shutdown();
}

private List<Dependency> fetchDependenciesFromRepo(Dependency dependency) {
    List<Dependency> dependencies = new ArrayList<>();
    try {
        String repoUrl = String.format(
            "https://repo1.maven.org/maven2/%s/%s/%s/%s-%s.pom",
            dependency.getGroupId().replace('.', '/'),
            dependency.getArtifactId(),
            dependency.getVersion(),
            dependency.getArtifactId(),
            dependency.getVersion()
        );

        Document document = Jsoup.connect(repoUrl).get(); //return an XML
        Element dependenciesElement = document.selectFirst("dependencies");

        if (dependenciesElement != null) {
            dependencies = extractDependencies(dependenciesElement, new HashMap<>());
        }
    } catch (Exception e) {
        // System.err.println("Failed to fetch dependencies for: " + dependency.getArtifactId());
    }

    return dependencies;
}
}
