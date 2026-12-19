import React, {  useCallback, useEffect, useState }  from 'react'
import { useNavigate } from "react-router-dom";
import Navbar from '../../component/Navbar';
import "./hierarchyPage.css";
import "./tree.css";
import Tree from 'react-d3-tree';
import ReactJson from 'react-json-view';
import {JsonEditor, githubDarkTheme} from 'json-edit-react';

const HierarchyPage = () => {

  // const backURL = process.env.REACT_APP_LinkAPI ;
    const backURL='/DependencyManager';

  const [hierarchyData, setHierarchyData] = useState(null);
  const [path,setPath] = useState("");
  const [filePath, setFilePath] = useState([]);
  const [updateGroupId, setUpdateGroupId] = useState('');
  const [updateArtifactId, setUpdateArtifactId] = useState('');
  const [updateVersion, setUpdateVersion] = useState('');
  const [swapDeatail,setSwapDetail] = useState(false);
  const [showUpdate , setShowUpdate] =useState(false);
  const [showAdd, setShowAdd] =useState(false);
  const [showAddExclusion, setShowAddExclusion] =useState(false);
  const [dependencyType, setDependencyType] = useState("dependencies");
  const [successModal, setSuccessModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDependency, setSelectedDependency] = useState(null);
  
    const [tempFile,setTempFile ] = useState(null); 
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [fileDetails, setFileDetails] = useState([]);  
    const [searchArtifact , setSearchArtifact] = useState("");
    const [searchFile , setSearchFile] = useState("");
    const [searchArtifactFilter , setSearchArtifactFilter] = useState("");
    const [greenFile,setGreenFile] = useState([]);
    const [flip, setFlip ] = useState(false);
    const [flip2, setFlip2 ] = useState(false);

    const [displayFile , setDisplayFile]= useState(null);
    const [selectedFile , setSelectedFile]= useState(null);
    const [filterDisplayFile , setFilterDisplayFile] = useState(null);

    const navigate = useNavigate();

    const initialDependencyText = 
    `<dependency>
      <groupId></groupId>
      <artifactId></artifactId>
      <version></version>
      <scope></scope>
    </dependency>`;

    const initialExlcusionText = 
    `<exclusion>
      <groupId></groupId>
      <artifactId></artifactId>
      <version></version>
    </exclusion>`;

    useEffect(()=>{
      const fun  = async () => {
       
          if(successModal){
 
            try{
              console.log(selectedFile.path)
              const response = await fetch(`${backURL}/api/pathToFile`,{
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: selectedFile.path,
              })
 
              if(response.ok){
                const base64Data = await response.text();
                const byteArray = Uint8Array.from(atob(base64Data), (char) => char.charCodeAt(0));
                const file = new File([byteArray], "show.xml");
 
                const formData = new FormData();
                formData.append("file", file);
 
                try {
                  const response2 = await fetch(`${backURL}/api/getFileDetails`, {
                    method: "POST",
                    body: formData,
                  });
 
                  if(response2.ok){
                    const updateSelected = await response2.json();
                    console.log(updateSelected,1)
                    updateSelected.path = selectedFile.path;
                    const updateTemp = updateSelected;
 
                    setFilterDisplayFile(updateSelected);
                    setSelectedFile(updateSelected);
                    let index = -1;
 
                    for(let i=0;i<fileDetails.length;i++){  
                      if(fileDetails[i].artifactId===updateTemp.artifactId && fileDetails[i].version=== updateTemp.version){
                        fileDetails[i] = updateSelected;
                        index = i;
                        break;
                      }
                    }
                    setLoadingData(true);

                    const response =await fetch(`${backURL}/api/fileModelToDependencyTree`,{
                      method:"POST",
                      headers: {
                        "Content-Type": "application/json", 
                      },
                      body: JSON.stringify(updateSelected),
                    })
                    const data = await response.json();
                    console.log(data);
                    //changing to fileDisplay to give time to rerender 
                    setSwapDetail(!swapDeatail);
                    setDisplayFile(data)
                    setLoadingData(false);

                  }
                  else{
                    console.log("fileDetail Fetch error")
                  }


                } catch (error) {
                  console.error("Error uploading file:", error);
                  // alert("Failed to upload file.");
                }
              }
            }
            catch(e){
              console.log(e)
            }
          }
      }
      fun();
    },[successModal])

    const [dependencyText, setDependencyText] = useState(initialDependencyText);
    const [exclusionText, setExclusionText] = useState(initialExlcusionText);

    const handleAddClick = () => {
      setDependencyText(initialDependencyText); 
    };

    const handleExcludeClick = () => {
      setExclusionText(initialExlcusionText);
    }

    const searchArtifactFunction= async()=>{
      let temp = [];

      for(let i=0;i<fileDetails.length;i++){

        let flag = false;
        fileDetails[i].dependencies?.forEach((item)=>{
          if(searchArtifact === item.artifactId)flag = true;
        })
        fileDetails[i].dependenciesFromParent?.forEach((item)=>{
          if(searchArtifact === item.artifactId)flag = true;
        })
        if(flag)
        temp.push(fileDetails[i].artifactId+":"+fileDetails[i].version);
      }
 
      setGreenFile(temp);
    }

    const searchFileFunction= async()=>{
      let temp = [];

      for(let i=0;i<fileDetails.length;i++){

        // searchFile
        if(fileDetails[i].artifactId.includes(searchFile)){
          temp.push(fileDetails[i].artifactId+":"+fileDetails[i].version);
        }

      }
      setGreenFile(temp);
    }

    const handleAnalyzeWithPath = async()=>{
      
      try{
        if(path!=""){
        setLoading(true);
        setFlip2(true)

        const response = await fetch(`${backURL}/api/pathToAllFile`,{
          method:"POST",
          body:JSON.stringify(path)
        });

        if(response.ok){
          const base64DataArray = await response.json(); 
          let temp = [];

          const fileo = base64DataArray.map((base64Data, index) => {
            const [tempPath , encodeString ] = base64Data.split("::");
            temp.push(tempPath);
            const byteArray = Uint8Array.from(atob(encodeString), (char) => char.charCodeAt(0));
            return new File([byteArray], `File${index + 1}.xml`); 
          });
          console.log(fileo);
          setFiles([...files,...fileo]);  // did this to add the + file fature but I removed that so can chnage it to setFiles(...fileo);
          setFilePath(temp);
        }
        else alert("No path  ");
      }
      }
      catch(e){}
    }

    useEffect(()=>{
      const fetchFileData = async ()=>
        {
          if (files.length === 0) {
            console.log("no FIles")
              // alert("No files to analyze!");
              return false;
          }

          setLoading(true);
          const newFileDetails = [];
          
          try {
            for (const file of files) {
              const formData = new FormData();
              formData.append("file", file);
                const response = await fetch(`${backURL}/api/getFileDetails`, {
                  method: "POST",
                  body: formData,
                });
        
                if (response.ok) {
                  const data = await response.json();
                  newFileDetails.push(data);
                } else {
                  alert(`Failed to process ${file.name}`);
                  return false;
                }
                
            }
              for(let i=0;i<newFileDetails.length;i++){
                newFileDetails[i].path = filePath[i];
              }
            setFileDetails(newFileDetails);
            setLoading(false);
          } catch (error) {
            console.error("Error uploading file:", error);
            return false;
          }
      
          return true;
        }
      fetchFileData();
    },[files])


    useEffect(()=>{
      const transform = (data) => {

        return {
          name: data.artifactId, // Use the `artifactId` as the `name`
          children: (data.child || []).map(transform), // Recursively transform children
        };
      };
      const fetchHierarchy = async () => {        

        try {
          const response = await fetch(`${backURL}/api/getHierarchy`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(fileDetails),
          });
  
          if (response.ok) {
            const data = await response.json(); 

            const temp = {artifactId : "Files", child :[]};
            temp.child = data;
            const transformData = transform(temp);
            setHierarchyData(transformData);

          } else {
            console.error('Failed to fetch hierarchy');
          }
        } catch (error) {
          console.error('Error fetching hierarchy:', error);
        }
      };
      fetchHierarchy();
    },[fileDetails])

    useEffect(()=>{
      // rescursion check hai bhai
      function search(item){

        if(item?.artifactId.includes(searchArtifactFilter))
            return true;
        
        if (Array.isArray(item.child)) 
          for (const temp of item.child) {
            if (search(temp)) 
              return true; // 
          }
          return false;
      }

      if(swapDeatail){
        let tempDep={};
        tempDep.path = selectedFile.path;
        tempDep.parent = selectedFile.parent;
        tempDep.version = selectedFile.version;   
        let temp = [];
          selectedFile.dependencies?.forEach((dep)=>{
            if(dep.artifactId.includes(searchArtifactFilter)){
                temp.push(dep);
            }
          })
        tempDep.dependencies = temp;
        temp = [];
          selectedFile.dependenciesFromParent?.forEach((dep)=>{
            if(dep.artifactId.includes(searchArtifactFilter)){
                temp.push(dep);
            }
          })
        tempDep.dependenciesFromParent = temp;
        setFilterDisplayFile(tempDep)

      }else{
        let tempDep={};
        tempDep.artifactId = displayFile?.artifactId;
        let temp =[];
        displayFile?.child?.forEach((dep)=>{
          if(search(dep)){
            temp.push(dep);
          }
        })

        tempDep.child = temp;
        setFilterDisplayFile(tempDep);

      }
    },[searchArtifactFilter])

    const removeEmptyChild = (data) => {
      if (!data || typeof data !== 'object') return data;

      if (Array.isArray(data)) {
        let result = [];

        data.forEach((item) => {
          const processedItem = removeEmptyChild(item);
          if (processedItem.child && Array.isArray(processedItem.child) && processedItem.child.length === 0) {
            if (processedItem.artifactId) 
              result.push({...processedItem})
              // result.push({artifactId:processedItem.artifactId})
          } else 
            result.push(processedItem);
        });
        return result;
      }
    
      return Object.fromEntries(
        Object.entries(data).map(([key, value]) => {
          if (key === 'child') 
            return [key, removeEmptyChild(value)];
          
          return [key, value];
        })
      );
    };

    const showFile = async(fileInfo)=>{
      
      let index = 0,flag = false;
      for(let i=0;i<fileDetails.length;i++){
        if(fileInfo === fileDetails[i].artifactId+":"+fileDetails[i].version){
          setSelectedFile(fileDetails[i]);
          setSwapDetail(true);
          setFilterDisplayFile(fileDetails[i]);
          index = i;
          flag= true;
          setFlip(true);
          break;
        }
      }
      window.scrollTo({  top: document.body.scrollHeight, behavior: "smooth" });

      
      if(flag){
        try{
          setLoadingData(true);

          const response =await fetch(`${backURL}/api/fileModelToDependencyTree`,{
            method:"POST",
            headers: {
              "Content-Type": "application/json", 
            },
            body: JSON.stringify(fileDetails[index]),
          })
          const data = await response.json(); 
          console.log(data);

          setDisplayFile(removeEmptyChild(data));

          if(!swapDeatail)
          setFilterDisplayFile(removeEmptyChild(data));


          setLoadingData(false);

        }
        catch(e){
          console.log(e);
        }
      }
      }

    const addCall = async ()=>{
        //dependencyText : string
        //dependencyType : radio

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(dependencyText, "application/xml");

        const groupId = xmlDoc.getElementsByTagName("groupId")[0].textContent;
        const artifactId = xmlDoc.getElementsByTagName("artifactId")[0].textContent;
        const version = xmlDoc.getElementsByTagName("version")[0].textContent||'';
        const scope = xmlDoc.getElementsByTagName("scope")[0]?.textContent ||'';

        if(groupId==="" || artifactId===""){
          alert("Please Enter GroupId and ArtifactId Atleast")
          return;
        }
        
        const newDep = {
          groupId,
          artifactId,
          version,
          scope
        };
        const newDepPath = encodeURIComponent(selectedFile.path);
        const flag = dependencyType==="dependencies"?false:true;

        try{
          const response =await fetch(`${backURL}/api/addDependency?flag=${flag}&path=${newDepPath}`,{
            method:"POST",
            headers: {
              "Content-Type": "application/json",
            },
            body : JSON.stringify(newDep)
          })
          
          const result = await response.json();

            if (response.ok && result) {
                setSuccessModal({
                    message: "Dependency added successfully!",
                });

                setTimeout(() => setSuccessModal(null), 2000);
            } else {
                setSuccessModal({ message: "Something went wrong!" });

                setTimeout(() => setSuccessModal(null), 2000);
            }
        }
        catch(e){
          console.log(e);
        }

    }

    const addExclusion = async()=>{
      // selectedDependency
      // exclusionText
      // dependencyType
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(exclusionText, "application/xml");
      
      const groupId = xmlDoc.getElementsByTagName("groupId")[0].textContent;
      const artifactId = xmlDoc.getElementsByTagName("artifactId")[0].textContent;
      const version = xmlDoc.getElementsByTagName("version")[0].textContent||'';

      const exclusionDep = {
        groupId,
        artifactId,
        version
      };

      const payload=[selectedDependency,exclusionDep];
      const flag = dependencyType==="dependencies"?false:true;
      const EXfilePath = encodeURIComponent(selectedFile.path);

      try{
        const response = await fetch(`${backURL}/api/addExclusion?flag=${flag}&path=${EXfilePath}`,{
          method:"POST",
          headers: {
            "Content-Type": "application/json",
          },
          body : JSON.stringify(payload)
        })

        const result = await response.text();

        // console.log(result  )

            if (response.ok ) {
                setSuccessModal({
                    message: "Exclusion added successfully!",
                });

                setTimeout(() => setSuccessModal(null), 2000);
            } else {
                setSuccessModal({ message: "Something went wrong!" });

                setTimeout(() => setSuccessModal(null), 2000);
            }
      }
      catch(e){
          console.log(e);
      }
    }
    
    const renderCustomNode = ({ nodeDatum ,toggleNode }) => (
        <g onClick={()=>{

        }}>
          <circle r={16} fill="#005792" stroke="#00bcd4" strokeWidth={3} onClick={() => toggleNode()}/>
          <foreignObject width="150" height="100" x={40} y={-50}>
            <>
            <div style={{
                backgroundColor: greenFile.some((item) => item === nodeDatum.name) ? '#568203' : '#1230AE',
                color:'white',
                border: '1px solid #6a9ab0',
                borderRadius: '10px',
                padding: '4px 8px',
                fontSize: '14px',
                fontFamily:"arial" ,
                width: '100%', 
                height: '100%',
                overflow: 'auto',
                opacity: "0.9",
                }}>             
                  {nodeDatum.name.split(":")[0]}
                  <br />
                  {nodeDatum.name.split(":")[1]}
                <br />
                {
                  nodeDatum.name.split(":")[0] != "Files" && (
                    <div>
                      <button className='btn' style={{backgroundColor:"#EEEDEB",color:"whitesmoke",border:"1px solid gray",width:"50%", marginLeft:"auto",color:"black"}} title="Open the file to get its information!" onClick={()=>{showFile(nodeDatum.name)}}>Open 📂</button>
                    </div>
                  )
                }
              </div>

            </>
            
          </foreignObject>
        </g>
    );

    const handleBuildProject = async () => {
      
  
      // Extract folder path from the first file path
      const folderPath = selectedFile.path.substring(0, selectedFile.path.lastIndexOf("\\"));
  
      try {
          const response = await fetch(`${backURL}/api/buildProject`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ folderPath }),
          });
  
          const result = await response.text();
          if (response.ok) {
              alert(`Build successful: ${result}`);
          } else {
              alert(`Build failed: ${result}`);
          }
      } catch (error) {
          console.error("Error triggering build:", error);
          alert("Failed to trigger build.");
      }
  };

  const getNestedDependency = (obj, pathArray) => {
    return pathArray.reduce((acc, key) => acc && acc[key], obj);
  };

  const deleteExclusion = async(para)=>{
    console.log(para)

    const parentIndex = para.path[1]; // Always 0
    const excludeIndex = para.path[para.path.length - 1]; // Last index in path

    const selectedDep = filterDisplayFile.child[parentIndex];
    const excludeDep = getNestedDependency(filterDisplayFile, para.path);

    console.log(selectedDep);
    console.log(excludeDep);

    let flag = true;
    selectedFile.dependenciesFromParent?.forEach((data,index)=>{
      if(data.artifactId === selectedDep.artifactId && data.version === selectedDep.version && data.groupId === selectedDep.groupId){
          flag = false;
      }
    })


    const payload = [selectedDep,excludeDep];
    const path = encodeURIComponent(selectedFile?.path);

    try{
      const response = await fetch(`${backURL}/api/addExclusion?flag=${flag}&path=${path}`,{
        method:"POST",
        headers: {
          "Content-Type": "application/json",
        },
        body : JSON.stringify(payload)
      })
      if(response.ok){
        console.log(await response.text())
        console.log("Exclusion Added");
        setSuccessModal({message:"ExclusionAdded"});
        setTimeout(() => setSuccessModal(null), 2000);
      }
    }
    catch(e){
      console.log(e);
    }

  }


  

  return (
    <>
      <Navbar/>
      <div  style={{ backgroundColor:"transparent",  height:"117vh"}}>
        

        {
            
              <>
                <br />
                <br />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  <h1 style={{ margin: 0 , color : 'white'}}>Hierarchy Manager</h1>
 
                  <span className="info-icon"style={{color:'white'}}>🛈
                    <span className="tooltip-text">
                      The Dependency Analyzer enables users to upload a project directory to analyze dependencies in pom.xml files, including direct and transitive dependencies.
                      <br />
                      Users can also search for specific dependencies by artifactId to check their presence across files.
                    </span>
                  </span>
                </div>
                <br />
                <br />
                <div style={{ backgroundColor:"#D8E3E7",display:"flex",border:"2px solid grey",borderRadius:"6px",padding:"30px 20px",width:"40vw",margin:"auto"}}>
              
                  <div style={{ flex:2}}>   
                    <div className="d-flex align-items-center">
                      <span style={{ color:"black", marginRight:"20px"}}> Enter Files Path : </span> 
                      <input
                          id="fileInput"
                          type="text"
                          placeholder="Enter file path..."
                          style={{
                              width: "60%",
                              backgroundColor: "white",
                              color: "black",
                              padding: "10px 15px",
                              border: "1px solid grey",
                              borderRadius: "5px",
                              fontSize: "16px",
                              outline: "none",
                              boxSizing: "border-box",
                              transition: "border-color 0.3s ease, box-shadow 0.3s ease",
                          }}
                          onChange={(e) => { setPath(e.target.value) }}
                          onFocus={(e) => { e.target.style.borderColor = "#6c9eeb"; e.target.style.boxShadow = "0 0 8px rgba(108, 158, 235, 0.6)" }}
                          onBlur={(e) => { e.target.style.borderColor = "#444"; e.target.style.boxShadow = "none" }}
                      />
                      <button
                          onClick={handleAnalyzeWithPath}
                          className="btn"
                          style={{
                              backgroundColor: "#1230AE",
                              color: "whitesmoke",
                              padding: "10px 15px", 
                              borderRadius: "8px", 
                              fontWeight: "bold", 
                              cursor: "pointer", 
                              marginLeft: "20px",
                              outline: "none", 
                              transition: "all 0.3s ease", 
                          }}
                          title="Get the hierarchy of the pom.xml files in this Direcotory!"
                          
                      >
                          Analyze
                      </button>
                      
                    </div>
                    </div>          
                </div>
              </>
            
        }
        
        {
          
          <>  
            <div style={{ width:"95vw",justifyContent:"space-around", margin:"auto", height:"93.5vh", overflow:"hidden"}}>

            {
              loading ? <>
                        <div className="loader">
                          <div className="inner one"></div>
                          <div className="inner two"></div>
                          <div className="inner three"></div>
                          
                        </div>
                        
              </>:(
                <>
                
                
                  {!flip && hierarchyData && hierarchyData.children.length !=0 &&
                      (         
                         
                            <div style={{ width: '100%',height:"100%"}}>

                              <div style={{  borderBottom:"2px solid black", margin:"auto", width:"50%", alignItems:"center",color:"whitesmoke"}}>
                                    <br />
                                    <div style={{textAlign:"center"}}>
                                    <span style={{color:"white",fontFamily:"roboto", marginLeft:"10px",marginLeft:"auto"}}>Enter File Name : </span>
                                    <input type="text" placeholder="  Enter File name to search..." onChange={(e)=>{setSearchFile(e.target.value)}}
                                    style={{ borderRadius:"2px",height:"23px",width:"25vw", border:"1px solid grey",background:"white", color:"black", marginLeft:"10px"}}/>
                                    <button onClick={searchFileFunction} className="" 
                                      style={{ backgroundColor:"#1230AE", border:"1px solid grey",color:"whitesmoke",marginLeft:"10px",borderRadius:"2px",marginRight:"auto",padding:"5px 15px",cursor:"pointer"}}
                                      title="Search for the file in this directory!"
                                      >
                                      Search
                                    </button>
                                    
                                    </div>
                                    <br />
                                    <div style={{textAlign:"center"}}>
                                    <span style={{color:"white",fontFamily:"roboto", marginLeft:"10px",marginLeft:"auto"}}>Enter Artifact Id : </span>
                                    <input type="text" placeholder="  Enter Dependency's Artifact Id to search..." onChange={(e)=>{setSearchArtifact(e.target.value)}}
                                    style={{ borderRadius:"2px",height:"23px",width:"25vw", border:"1px solid grey",background:"white", color:"black", marginLeft:"10px"}}/>
                                    <button onClick={searchArtifactFunction} className="" 
                                      style={{ backgroundColor:"#1230AE", border:"1px solid grey",color:"whitesmoke",marginLeft:"10px",borderRadius:"2px",marginRight:"auto",padding:"5px 15px",cursor:"pointer"}}
                                      title="Search for the Dependency in this directory!"
                                      >
                                      Search
                                    </button>
                                    </div>
                                    <br/>

                              </div>
                              <div style={{height:"90%"}}>
                              {
                                greenFile && (
                                  <Tree
                                  data = {hierarchyData}
                                  orientation="vertical"
                                  separation={{ siblings: 1.7, nonSiblings: 2 }}
                                  translate={{ x: 750, y: 70}}
                                  renderCustomNodeElement={renderCustomNode}
                                  />
                                )
                              }
                              </div>
                            </div>
                         

                      ) 
                    }
                    <br />
                    {
                  flip && filterDisplayFile && (
                    
                    <div style={{height:"100%",backgroundColor:"transparent", margin:'auto', borderRadius:"5px",border:"2px solid grey", paddingRight:"10px"}}>

                      <div style={{height:"10%",  margin:"auto", display:'flex', alignItems:"center",color:"whitesmoke",justifyContent:"space-between"}}>
                        <div style={{ flex: 2, display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{overflow:'hidden', marginLeft:'20px', border:'1px solid #1230AE ', borderRadius:'3px'}}>
                          <button 
                            className='btn' 
                            onClick={() =>
                               {setFlip(false);
                                window.scrollTo({  top: 0, behavior: "smooth" });
                               }
                              }
                            style={{ 
                              padding: '8px 16px', 
                              backgroundColor: '#f0f0f0', 
                              border: '1px solid grey', 
                              cursor: 'pointer', 
                              fontWeight: 'bold', 
                              transition: 'background-color 0.3s ease' ,
                              scale:'1.6'
                            }}
                            title="Go Back to the Hierarchy page!"
                            >
                            🔙
                          </button></div>

                          <button 
                            onClick={() => { setShowAdd(true); setShowAddExclusion(false); handleAddClick(); }} 
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#1230AE',
                              border: '1px solid grey',
                              borderRadius: '5px',
                              color: '#fff',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              transition: 'background-color 0.3s ease'
                            }}
                            title="Click to add a Dependency!"
                            >
                            Add Dependency
                          </button>

                          <button 
                            onClick={() => { 
                              setShowAddExclusion(true); 
                              setShowAdd(false);
                              handleExcludeClick(); 
                            }} 
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#1230AE',
                              border: '1px solid grey',
                              borderRadius: '5px',
                              color: '#fff',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              transition: 'background-color 0.3s ease'
                            }}
                            title="Click to add an Exclusion!"
                            >
                            Add Exclusion
                          </button>
                        
                        </div>

                        <div style={{display: 'flex', alignItems: 'center', flex: 2, padding: '10px'}}>
                          <div style={{display: 'flex', alignItems: 'center'}}>
                            <span style={{marginRight: '10px', color: 'white', fontWeight: '500'}}>Search:</span>
                            <input 
                              type="text" 
                              style={{ 
                                borderRadius: '6px', 
                                border: '1px solid #4e5b62', 
                                background: 'white', 
                                color: 'black', 
                                padding: '8px 12px', 
                                width: '200px',
                                outline: 'none',
                                transition: 'border 0.3s ease'
                              }} 
                              value={searchArtifactFilter}
                              onChange={e => setSearchArtifactFilter(e.target.value)} 
                              id='searchArti2' 
                              placeholder="Search artifact..."
                            />
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginLeft:"auto" }}>
                          <label
                            style={{
                                display: "flex",
                                alignItems: "center",
                                backgroundColor: "#1230AE",
                                color: "white",
                                padding: "5px 10px",
                                fontSize: "12px",
                                fontWeight: "600",
                                borderRadius: "5px",
                                border: "1px solid white",
                                cursor: "pointer",
                                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                                transition: "all 0.3s ease-in-out",
                                transform: "scale(1)",
                                marginLeft: "10px",
                                gap: "8px", // Spacing between checkbox and text
                            }}
                            title="Check to get the Dependency Details!"
                        >
                            <input
                                type="checkbox"
                                checked={swapDeatail}
                                onChange={() => {
                                    setSwapDetail(!swapDeatail);
                                    setFilterDisplayFile(selectedFile);
                                    setSearchArtifactFilter("");
                                }}
                                style={{
                                    width: "16px",
                                    height: "16px",
                                    accentColor: "white", // Checkbox color
                                    cursor: "pointer",
                                }}
                            />
                            File Details
                        </label>


                            <label
                              style={{
                                  display: "flex",
                                  alignItems: "center",
                                  backgroundColor: "#1230AE",
                                  color: "white",
                                  padding: "5px 10px",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  borderRadius: "5px",
                                  border: "1px solid white",
                                  cursor: "pointer",
                                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                                  transition: "all 0.3s ease-in-out",
                                  transform: "scale(1)",
                                  marginLeft: "auto",
                                  gap: "8px", // Spacing between checkbox and text
                              }}
                              title="Check to get each Dependency's Transitive Dependency Details!"
                          >
                              <input
                                  type="checkbox"
                                  checked={!swapDeatail}
                                  onChange={() => {
                                      setSwapDetail(!swapDeatail);
                                      if (displayFile) setFilterDisplayFile(displayFile);
                                      setSearchArtifactFilter("");
                                  }}
                                  style={{
                                      width: "16px",
                                      height: "16px",
                                      accentColor: "white", // Checkbox color
                                      cursor: "pointer",
                                  }}
                              />
                              Transitive Details
                          </label>


                            
                          </div>
                          <button 
                                className="apply-changes-button"
                                style={{
                                    backgroundColor: "black",
                                    color: "white",
                                    padding: "10px 20px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    borderRadius: "5px",
                                    border: "1px solid white",
                                    cursor: "pointer",
                                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                                    transition: "all 0.3s ease-in-out",
                                    transform: "scale(1)",
                                    marginLeft: "auto"
                                }}
                                onClick={handleBuildProject}
                                title="Build the project!"
                            >
                                Build
                            </button>

                        </div>
                      </div>

                      <div style={{ display:"flex",height:"100%"}}>

                        <div style={{flex:1.5,height:"100%",padding:"10px",color:"white"}}>
                            <p>Path : {selectedFile?.path} 
                            <span onClick={()=>{
                              navigator.clipboard.writeText(selectedFile.path)
                            }} style={{ cursor: "pointer", marginLeft: "8px" }} title="Copy the Path" >📋</span> </p>
                            
                           
                            {showAdd && !showAddExclusion && (
                              <div
                              style={{
                                border: "1.5px solid white",
                                padding: "20px",
                                position: "relative",
                                width: "90%",
                                margin: "auto",
                                backgroundColor: "#D8E3E7",
                                borderRadius: "8px",
                              }}
                            >
                              <div
                                style={{
                                  position: "absolute",
                                  top: "10px",
                                  right: "10px",
                                  fontSize: "20px",
                                  cursor: "pointer",
                                  color: "#a00",
                                }}
                                onClick={() => setShowAdd(false)}
                              >
                                ✖️
                              </div>
                              <h4 className="text-center" style={{ color: "#333", marginBottom: "20px", textAlign: "center" }}>
                                <h2 style={{fontFamily:"roboto"}}><u>Add a Dependency</u></h2>
                              </h4>
                              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                                <label style={{ marginRight: "20px" }}>
                                  <input
                                    type="radio"
                                    name="dependencyType"
                                    value="dependencies"
                                    checked={dependencyType === "dependencies"} 
                                    onChange={() => setDependencyType("dependencies")} 
                                  />
                                  <span title="Add the dependency under the <dependencies> tag!" style={{color:"black"}}>&lt;dependencies&gt;</span>
                                </label>
                                <label>
                                  <input
                                    type="radio"
                                    name="dependencyType"
                                    value="dependencyManagement"
                                    checked={dependencyType === "dependencyManagement"}
                                    onChange={() => setDependencyType("dependencyManagement")} 
                                  />
                                  <span title="Add the dependency under the <dependencyManagement> tag!" style={{color:"black"}}>&lt;dependencyManagement&gt;</span>
                                </label>
                              </div>
                             
                              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                                <textarea
                                  value={dependencyText}
                                  onChange={(e)=>{setDependencyText(e.target.value);}}
                                  style={{
                                    padding: "8px",
                                    width: "80%",
                                    height: "150px",
                                    border: "2px solid black",
                                    borderRadius: "5px",
                                    fontSize: "16px",
                                    fontFamily: "monospace", 
                                  }}
                                />
                              </div>
                        
                              <div style={{ textAlign: "center" }}>
                                <button
                                  style={{
                                    padding: "12px 24px",
                                    backgroundColor: "#1230AE",
                                    border: "1px solid white",
                                    borderRadius: "5px",
                                    color: "#fff",
                                    fontWeight: "bold",
                                    fontSize: "16px",
                                    cursor: "pointer",
                                  }}
                                  onClick={addCall}
                                >
                                  Add Dependency
                                </button>
                              </div>
                              
                            </div>
                            )}


                            {showAddExclusion && !showAdd && (
                              <div
                              style={{
                                border: "1.5px solid grey",
                                padding: "20px",
                                position: "relative",
                                width: "90%",
                                margin: "auto",
                                backgroundColor: "#D8E3E7",
                                borderRadius: "8px",
                              }}
                            >
                              <div
                                style={{
                                  position: "absolute",
                                  top: "10px",
                                  right: "10px",
                                  fontSize: "20px",
                                  cursor: "pointer",
                                  color: "#a00",
                                }}
                                onClick={() => setShowAddExclusion(false)}
                              >
                                ✖️
                              </div>
                              <h4 className="text-center" style={{ color: "#333", marginBottom: "20px", textAlign: "center" }}>
                                <h2 style={{fontFamily:"roboto"}}><u>Add an Exclusion</u></h2>
                              </h4>
                              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                                <label style={{ marginRight: "20px" }}>
                                  <input
                                    type="radio"
                                    name="dependencyType"
                                    value="dependencies"
                                    checked={dependencyType === "dependencies"}
                                    onChange={() => setDependencyType("dependencies")}
                                  />
                                  <span title="Add the excluions to the dependencies under the <dependencies> tag!" style={{color:"black"}}>&lt;dependencies&gt;</span>
                                </label>
                                <label>
                                  <input
                                    type="radio"
                                    name="dependencyType"
                                    value="dependencyManagement"
                                    checked={dependencyType === "dependencyManagement"} 
                                    onChange={() => setDependencyType("dependencyManagement")}
                                  />
                                  <span title="Add the excluions to the dependencies under the <dependencyManagement> tag!" style={{color:"black"}}>&lt;dependencyManagement&gt;</span>
                                </label>
                              </div>

                              {/* Search Bar */}
                              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                                <input
                                  type="text"
                                  placeholder="Search Artifact ID..."
                                  value={searchQuery}
                                  onChange={(e) => setSearchQuery(e.target.value)}
                                  style={{
                                    padding: "8px",
                                    width: "80%",
                                    border: "2px solid black",
                                    borderRadius: "5px",
                                    fontSize: "16px",
                                    backgroundColor: "#D8E3E7"
                                  }}
                                />
                              </div>
                              
                             
                              <div style={{ textAlign: "center", marginBottom: "20px", maxHeight: "150px", overflowY: "auto", border: "2px solid black", padding: "10px", borderRadius: "8px", width:"70%", margin:"auto" }}>
                                {(dependencyType !== "dependencyManagement"
                                  ? selectedFile.dependenciesFromParent || []
                                  : selectedFile.dependencies || []
                                )
                                  .filter(dep => dep.artifactId && dep.artifactId.toLowerCase().includes(searchQuery.toLowerCase()))
                                  .map((dep, index) => (
                                    <div 
                                      key={index} 
                                      style={{ 
                                        margin: "5px 0", 
                                        padding: "8px", 
                                        cursor: "pointer", 
                                        color: "black",
                                        backgroundColor: selectedDependency === dep ? "#d3e5ff" : "transparent", 
                                        border: selectedDependency === dep ? "2px solid #007bff" : "1px solid #ccc",
                                        borderRadius: "5px"
                                      }} 
                                      onClick={() => setSelectedDependency(dep)}
                                    >
                                      {dep.artifactId}
                                    </div>
                                  ))}

                              </div>
                              <br />
                              {selectedDependency && (
                                  <div style={{ padding: "10px", border: "2px solid #008CBA", borderRadius: "5px", backgroundColor: "#A7ECEE",width:"70%", margin:"auto", color:"black", textAlign:"center" }}>
                                    
                                    
                                    GroupId: <span style={{ fontWeight: "bold" }}>{selectedDependency.groupId}</span> <br />
                                    ArtifactId: <span style={{ fontWeight: "bold" }}>{selectedDependency.artifactId}</span>
                                  </div>
                                )}
                              <br />

                              
                              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                                <textarea
                                  value={exclusionText}
                                  onChange={(e)=>{setExclusionText(e.target.value);}} 
                                  style={{
                                    padding: "8px",
                                    width: "80%",
                                    height: "150px",
                                    border: "2px solid #ccc",
                                    borderRadius: "5px",
                                    fontSize: "16px",
                                    fontFamily: "monospace",
                                  }}
                                />
                              </div>
                        
                              <div style={{ textAlign: "center" }}>
                                <button
                                  style={{
                                    padding: "12px 24px",
                                    backgroundColor: "#1230AE",
                                    border: "none",
                                    borderRadius: "5px",
                                    color: "#fff",
                                    fontWeight: "bold",
                                    fontSize: "16px",
                                    cursor: "pointer",
                                  }}
                                  onClick={addExclusion} 
                                >
                                  Add Exclusion
                                </button>
                              </div>
                              
                            </div>
                            )}

                            {successModal && (
                              <div className="overlay">
                                <div className="success-box">
                                  <h2 className="success-title">{successModal.message}</h2>
                                  
                                </div>
                              </div>
                            )}

                        </div>

                        <div  style={{flex:1.5, height:"84%",overflowY:"scroll",scrollbarColor:"#282B30 gray",color:"whitesmoke",paddingBottom:"30px",backgroundColor:"#0D1117",borderRadius:"5px",border:"2px solid white",fontSize:"15px",padding:"10px"}}>
                          
                        {  !swapDeatail && loadingData?
                              <div class="loaderr-container">
                                <span class="loaderr"></span>
                              </div>: filterDisplayFile && (
                            <JsonEditor
                            data={filterDisplayFile}
                            theme={githubDarkTheme}
                            restrictAdd={true}
                            restrictEdit={true}
                            enableClipboard={false}
                            collapse={ (para)=>{
                              if(para.key=="child" && para.level >2 ) return true;
                              return false;
                            }}
                            onDelete={(para)=>{deleteExclusion(para)}}
                            restrictDelete={(para) => {
                              // console.log(para);
                              if(!swapDeatail && para.path?.length  !== 2)
                              return !Number.isInteger(para?.key);
                              else {
                                return true;
                              };
                          }}                       
                          
                            />
                        )}
                        </div>
                      </div>
                    </div>
                    ) 
                  }
                </>
              )
            }
            </div>

          </>
        }

      </div>
    </>
  )
}

export default HierarchyPage