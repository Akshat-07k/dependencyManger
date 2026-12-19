package com.example.demo.Service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PathToFile {
 
    @Autowired
    private UpdateFile updateFile;
 
    public List<String> getAllFile(String dir) {
       
        List<String> ans = new ArrayList<>();
 
        try{
            dir = dir.replace("\"", "").trim();
            Path path = Paths.get(dir);
 
            //Reading all using WALK
            Files.walk(path)
                .filter(Files::isRegularFile)
                .filter(file -> file.toString().endsWith(".xml"))
                .forEach(file ->{
                    try{
                        InputStream inputStream = Files.newInputStream(file); // Get InputStream for the file
                        Document document = Jsoup.parse(inputStream, "UTF-8", "");
 
                        if (document.selectFirst("artifactId") == null) {
                            // System.out.println("Skipping file without artifactId: " + file);
                            return;
                        }
                        String encoded = updateFile.getFile(file.toString());
                        if(encoded == null)return ;
 
                        encoded = file.toAbsolutePath().toString() + "::" + encoded;
                       
                        System.out.println(file.toAbsolutePath().toString());
 
                        ans.add(encoded);
 
                    }
                    catch (Exception e) {
                        System.out.println("Error processing file: " + file + ", Error: " + e.getMessage());
                    }
 
                });
                System.out.println(ans.size());
            return ans;
        }
        catch(Exception e){
            System.out.println(e);
            return null;
        }
    }
   
}