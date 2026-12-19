package com.example.demo.Service;

import java.io.File;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.w3c.dom.Document;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;

import com.example.demo.module.DependencyManager;

@Service
public class FileParserService {
    public ResponseEntity<List<DependencyManager>> uploadPathForCompare( List<String> filePaths){
                List<DependencyManager> dependencies = new ArrayList<>();
        Set<String> uniqueDependencies = new HashSet<>(); 

        try {
            for (String filePath : filePaths) {
                File file = new File(filePath);

                if (!file.exists() || file.isDirectory()) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
                }

                DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
                DocumentBuilder builder = factory.newDocumentBuilder();
                Document document = builder.parse(file);

                NodeList propertyNodes = document.getElementsByTagName("properties");
                Map<String, String> propertiesMap = new HashMap<>();
                if (propertyNodes.getLength() > 0) {
                    Node propertiesNode = propertyNodes.item(0);
                    NodeList childNodes = propertiesNode.getChildNodes();
                    for (int i = 0; i < childNodes.getLength(); i++) {
                        Node child = childNodes.item(i);
                        if (child.getNodeType() == Node.ELEMENT_NODE) {
                            propertiesMap.put(child.getNodeName(), child.getTextContent());
                        }
                    }
                }

                NodeList dependencyNodes = document.getElementsByTagName("dependency");
                for (int i = 0; i < dependencyNodes.getLength(); i++) {
                    Node dependencyNode = dependencyNodes.item(i);
                    NodeList childNodes = dependencyNode.getChildNodes();

                    String groupId = null;
                    String artifactId = null;
                    String version = null;

                    for (int j = 0; j < childNodes.getLength(); j++) {
                        Node child = childNodes.item(j);
                        if (child.getNodeName().equals("groupId")) {
                            groupId = child.getTextContent();
                        } else if (child.getNodeName().equals("artifactId")) {
                            artifactId = child.getTextContent();
                        } else if (child.getNodeName().equals("version")) {
                            version = child.getTextContent();
                        }
                    }

                    if (version != null && version.startsWith("${") && version.endsWith("}")) {
                        String propertyKey = version.substring(2, version.length() - 1);
                        version = propertiesMap.getOrDefault(propertyKey, version);
                    }

                    String uniqueKey = groupId + ":" + artifactId;

                    if (!uniqueDependencies.contains(uniqueKey)) {
                        uniqueDependencies.add(uniqueKey);

                        dependencies.add(new DependencyManager(groupId, artifactId, version, null));
                    }
                }
            }

            return ResponseEntity.ok(dependencies);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}
