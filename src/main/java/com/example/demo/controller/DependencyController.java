package com.example.demo.controller;


import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;


import com.example.demo.Service.ApplychangeService;
import com.example.demo.Service.FileParserService;
import com.example.demo.Service.VersionFetchService;

import com.example.demo.module.DependencyManager;
import com.example.demo.module.DependencyUpdateRequest;



@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000", allowedHeaders = "*")
public class DependencyController {
    
    @Autowired 
    private  FileParserService fileParserService;
    @PostMapping("/uploadPathForCompare")
    public ResponseEntity<List<DependencyManager>> uploadPathForCompare(@RequestBody List<String> filePaths) {
        return fileParserService.uploadPathForCompare(filePaths);
    }

    @Autowired
    private VersionFetchService versionFetchService;
    @PostMapping("/fetchPomVersionByPath")
    public String fetchPomVersionByPath(@RequestBody Map<String, String> requestBody) {
        return versionFetchService.fetchPomVersionByPath(requestBody);
    }

    @PostMapping("/fetchAllVersions")
    public ResponseEntity<List<String>> fetchAllVersions(@RequestBody Map<String, String> dependency) {
        return versionFetchService.fetchAllVersions(dependency);
    }

    
    @Autowired
    private ApplychangeService applychangeService;
    @PostMapping("/applychangestopom")
    public ResponseEntity<String> applyChangesToPom(@RequestBody List<DependencyUpdateRequest> dependencies) {
        return applychangeService.applyChanges(dependencies);
    }

    
    @GetMapping("/searchArtifact")
    public ResponseEntity<String> searchArtifact(@RequestParam String query) {
        String url = "https://search.maven.org/solrsearch/select?q=a:" + query + "*&rows=100&wt=json";
        RestTemplate restTemplate = new RestTemplate();
        String response = restTemplate.getForObject(url, String.class);
        return ResponseEntity.ok(response);
    }
}
