package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.Service.FileContentService;
import com.example.demo.Service.HierarchyService;
import com.example.demo.Service.PathToFile;
import com.example.demo.Service.UpdateFile;
import com.example.demo.module.FileModel;
import com.example.demo.module.Tree;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000", allowedHeaders = "*") 
public class HierarchyController {
        @Autowired
    private FileContentService fileContentService;
    @PostMapping("/getFileDetails")
    public FileModel getFileContent(@RequestPart("file") MultipartFile file, HttpServletRequest request) {
        System.out.println(request.getContentType());
        if(file.isEmpty())return null;
 
        return fileContentService.getFileContent(file);
        // return null;
    }

    @Autowired
    private HierarchyService hierarchyService;
    @PostMapping("/getHierarchy")
    public List<Tree> getHeirarchy(@RequestBody List<FileModel> list )
    {
        return hierarchyService.getHierarchy(list);
    }

    @Autowired
    private PathToFile pathToFile;

    @PostMapping("/pathToAllFile")
    public List<String> GetAllFile(@RequestBody String path) {
 
        return pathToFile.getAllFile(path);
    }

    
    @PostMapping("/dependencyTree")
    public Tree getDependencyTree(@RequestPart("file") MultipartFile file){
        return hierarchyService.dependencyTree(file);
    }

    @PostMapping("/fileModelToDependencyTree")
    public Tree postMethodName(@RequestBody FileModel file) {
        return hierarchyService.buildDependencyTree(file);
    }

    @PostMapping("/pathToFile")
    public String pathToFile(@RequestBody String path){
        return updateFile.getFile(path);
    }

    @Autowired
    private UpdateFile updateFile;
    @PostMapping("/addDependency")
    public boolean postMethodName(@RequestBody com.example.demo.module.Dependency dependency, @RequestParam("flag") boolean flag,@RequestParam("path") String path) {
        return updateFile.addDependency(dependency, flag, path);
    }

    @PostMapping("/addExclusion")
    public String postMethodName(@RequestBody List<com.example.demo.module.Dependency> dependencies,@RequestParam("flag") boolean flag,@RequestParam("path") String path) {
        return updateFile.addExclusion(dependencies,flag,path);
    }
}
