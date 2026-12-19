package com.example.demo.Service;

import java.io.File;
import java.util.List;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.transform.OutputKeys;
import javax.xml.transform.Transformer;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;

import com.example.demo.module.DependencyUpdateRequest;
import com.example.demo.module.PomFileVersion;

@Service
public class ApplychangeService {
    public ResponseEntity<String> applyChanges(List<DependencyUpdateRequest> dependencies){
        try {
            System.out.println("Received request to update POMs. Data: " + dependencies);

            for (DependencyUpdateRequest dependency : dependencies) {
                //System.out.println("Processing DependencyManager: " + dependency.getGroupId() + ":" + dependency.getArtifactId());

                for (PomFileVersion version : dependency.getVersions()) {
                    //System.out.println("Updating " + version.getPomFilePath() + " to version " + version.getVersion());
                    updatePomFile(version.getPomFilePath(), dependency.getGroupId(), dependency.getArtifactId(), version.getVersion());
                }
            }
            return ResponseEntity.ok("POM files updated successfully");
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Error updating POM files: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error updating POM files");
        }
    }

    private void updatePomFile(String pomFilePath, String groupId, String artifactId, String newVersion) {
        try {
            File pomFile = new File(pomFilePath);
            if (!pomFile.exists()) {
                System.err.println("POM file not found: " + pomFilePath);
                return;
            }
    
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(pomFile);
    
            doc.getDocumentElement().normalize();
    
            NodeList dependencies = doc.getElementsByTagName("dependency");
            boolean updated = false;
    
            for (int i = 0; i < dependencies.getLength(); i++) {
                Node depNode = dependencies.item(i);
                if (depNode.getNodeType() == Node.ELEMENT_NODE) {
                    Element depElement = (Element) depNode;
    
                    String existingGroupId = depElement.getElementsByTagName("groupId").item(0).getTextContent();
                    String existingArtifactId = depElement.getElementsByTagName("artifactId").item(0).getTextContent();
    
                    if (existingGroupId.equals(groupId) && existingArtifactId.equals(artifactId)) {
                        Node versionNode = depElement.getElementsByTagName("version").item(0);
                        if (versionNode != null) {
                            versionNode.setTextContent(newVersion);
                        } else {
                            Element newVersionElement = doc.createElement("version");
                            newVersionElement.setTextContent(newVersion);
                            depElement.appendChild(newVersionElement);
                        }
                        updated = true;
                    }
                }
            }
    
            if (!updated) {
                System.err.println("Dependency not found in " + pomFilePath);
            }
    
            TransformerFactory transformerFactory = TransformerFactory.newInstance();
            Transformer transformer = transformerFactory.newTransformer();
    
            transformer.setOutputProperty(OutputKeys.INDENT, "no");
    
            DOMSource source = new DOMSource(doc);
            StreamResult result = new StreamResult(pomFile);
            transformer.transform(source, result);
    
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Error updating POM file: " + pomFilePath);
        }
    }

}
