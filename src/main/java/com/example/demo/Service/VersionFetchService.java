package com.example.demo.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.io.StringReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.w3c.dom.Document;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import org.xml.sax.InputSource;

import java.util.stream.Collectors;
import javax.xml.parsers.*;
import org.w3c.dom.*;
import org.xml.sax.InputSource;

@Service
public class VersionFetchService {
    public  String fetchPomVersionByPath(Map<String, String> requestBody) {
        String filePath = requestBody.get("filePath");
        try {
            File pomFile = new File(filePath);
            if (!pomFile.exists()) {
                return "File not found";
            }

            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document document = builder.parse(pomFile);

            // Check for the <parent> tag
            NodeList parentNodes = document.getElementsByTagName("parent");
            if (parentNodes.getLength() > 0) {
                Node parentNode = parentNodes.item(0);
                NodeList childNodes = parentNode.getChildNodes();
                for (int i = 0; i < childNodes.getLength(); i++) {
                    Node child = childNodes.item(i);
                    if (child.getNodeName().equals("version")) {
                        return child.getTextContent();
                    }
                }
            }

            // If <parent> not found, check for the <project> tag
            NodeList projectNodes = document.getElementsByTagName("project");
            if (projectNodes.getLength() > 0) {
                Node projectNode = projectNodes.item(0);
                NodeList childNodes = projectNode.getChildNodes();
                for (int i = 0; i < childNodes.getLength(); i++) {
                    Node child = childNodes.item(i);
                    if (child.getNodeName().equals("version")) {
                        return child.getTextContent();
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return "N/A";
    }

    public ResponseEntity<List<String>> fetchAllVersions( Map<String, String> dependency){
        String groupId = dependency.get("groupId");
        String artifactId = dependency.get("artifactId");

        // Use a thread pool with 10 threads
        ExecutorService executorService = Executors.newFixedThreadPool(15);
        List<Future<List<String>>> futures = new ArrayList<>();

        // Submit tasks for fetching versions concurrently
        futures.add(executorService.submit(() -> getAllVersions(groupId, artifactId)));

        // Wait for all tasks to complete and collect the results
        List<String> allVersions = new ArrayList<>();
        for (Future<List<String>> future : futures) {
            try {
                allVersions.addAll(future.get());
            } catch (InterruptedException | ExecutionException e) {
                e.printStackTrace();
            }
        }

        executorService.shutdown(); // Properly shutdown the thread pool
        return ResponseEntity.ok(allVersions);
    }

    private List<String> getAllVersions(String groupId, String artifactId) {
        List<String> versions = new ArrayList<>();
        try {
            String urlString = String.format(
                    "https://repo1.maven.org/maven2/%s/%s/maven-metadata.xml",
                    URLEncoder.encode(groupId, "UTF-8").replace(".", "/"),
                    URLEncoder.encode(artifactId, "UTF-8")
            );
            System.out.println("Querying Maven Central for all versions with URL: " + urlString);
    
            URL url = new URL(urlString);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
    
            int responseCode = connection.getResponseCode();
            if (responseCode == HttpURLConnection.HTTP_OK) {
                BufferedReader in = new BufferedReader(new InputStreamReader(connection.getInputStream()));
                StringBuilder response = new StringBuilder();
                String inputLine;
                while ((inputLine = in.readLine()) != null) {
                    response.append(inputLine);
                }
                in.close();
    
                DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
                DocumentBuilder builder = factory.newDocumentBuilder();
                Document document = builder.parse(new InputSource(new StringReader(response.toString())));
    
                NodeList versionNodes = document.getElementsByTagName("version");
                for (int i = 0; i < versionNodes.getLength(); i++) {
                    Node versionNode = versionNodes.item(i);
                    versions.add(versionNode.getTextContent());
                }
    
                versions = versions.stream()
                        .filter(version -> !version.toLowerCase().matches(".*(alpha|beta|m|sec).*"))
                        .collect(Collectors.toList());
    
            } else {
                System.out.println("Failed to fetch all versions from Maven Central. HTTP response code: " + responseCode);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    
        return versions;
    }
    
}
