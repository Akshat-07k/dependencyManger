import React, { useState } from 'react';
import './CompareAndUpdatePage.css';
import Navbar from '../../component/Navbar';
import { useEffect } from 'react';
import * as XLSX from 'xlsx';




const CompareAndUpdatePage = () => {

    // const backURL = process.env.REACT_APP_LinkAPI || "";
    const backURL='/DependencyManager';


    const [filePaths, setFilePaths] = useState([{ id: 1, path: '' }]);
    const [dependencies, setDependencies] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [v, setV] = useState(null); 
    const [searchTerm, setSearchTerm] = useState(''); 
    const [showAllVersions, setShowAllVersions] = useState(false); 
    const [originalVersions, setOriginalVersions] = useState([]); 
    const [backportActive, setBackportActive] = useState(new Array(filePaths.length).fill(false));
    const [isVersionsFetched, setIsVersionsFetched] = useState(false);
    const [modifiedDependencies, setModifiedDependencies] = useState([]);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [selectedReceiverColumn, setSelectedReceiverColumn] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [selectedRow, setSelectedRow] = useState(null);
    const [filterEnabled, setFilterEnabled] = useState(true);





    const filteredDependencies = dependencies.filter((dependency) =>
        dependency.artifactId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        if (searchTerm.length < 2) {
            setSuggestions([]);
            return;
        }
    
        // only artifactIds
        const artifactIds = dependencies
            .map((dep) => dep.artifactId)
            .filter((artifactId, index, self) =>
                artifactId.toLowerCase().includes(searchTerm.toLowerCase()) &&
                self.indexOf(artifactId) === index // for uniqueness
            );
    
        setSuggestions(artifactIds);
    }, [searchTerm, dependencies]); 
    

    const handleSelectSuggestion = (suggestion) => {
        setSearchTerm(suggestion);
        setSuggestions([]); 
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter") {
            setSuggestions([]); 
        }
    };
    
    
    const handleCheckboxChange = (fileIndex) => {
        console.log(fileIndex)
        //setSelectedReceiverColumn([...selectedReceiverColumn,fileIndex]);
        setSelectedReceiverColumn((prevSelected) => {
                if (prevSelected.includes(fileIndex)) {
                    return prevSelected.filter((index) => index !== fileIndex); // Deselect
                } else {
                    return [...selectedReceiverColumn, fileIndex]; // Select and add to the array
                    // console.log(fileIndex)
                }
            });
    };    

    const addFilePathField = () => {
        setFilePaths([...filePaths, { id: Date.now(), path: '' }]);
    };

    const removeFilePathField = (id) => {
        if (filePaths.length === 1) return; 
        setFilePaths(filePaths.filter((fileObj) => fileObj.id !== id));
    };

    const handlePathChange = (e, id) => {
        const updatedPaths = filePaths.map((fileObj) =>
            fileObj.id === id ? { ...fileObj, path: e.target.value } : fileObj
        );
        setFilePaths(updatedPaths);
    };


    const handleBackport = (depIndex, fileIndex) => {
        const updatedDependencies = [...filteredDependencies];
    
        // Copy version from the next column to the current column
        updatedDependencies[depIndex][`pom${fileIndex + 1}Version`] = updatedDependencies[depIndex][`pom${fileIndex + 2}Version`]!='N/A' ? updatedDependencies[depIndex][`pom${fileIndex + 2}Version`] : updatedDependencies[depIndex][`pom${fileIndex + 1}Version`];
    
        setDependencies(updatedDependencies);
    
        
    };
     
    const handleUndo = (groupId, artifactId, pomIndex) => {
        // Find the dependency
        const dep = filteredDependencies.find((dep) => dep.groupId === groupId && dep.artifactId === artifactId);
    
        // Get the original version
        const originalVersion = originalVersions[`${groupId}:${artifactId}`][pomIndex];
    
        // Update
        setDependencies((prevDependencies) => {
            const updatedDependencies = prevDependencies.map((d) => {
                if (d.groupId === groupId && d.artifactId === artifactId) {
                    return { ...d, [`pom${pomIndex + 1}Version`]: originalVersion };
                }
                return d;
            });
            return updatedDependencies;
        });
    
        
    };
    
    const handleVersionChange = (depIndex, selectedVersion) => {
        setDependencies((prevDependencies) => {
          const updatedDependencies = [...prevDependencies];
          if (selectedRow === depIndex) {
            for (let i = 0; i < filePaths.length; i++) {
                updatedDependencies[depIndex][`pom${i + 1}Version`] = selectedVersion;
            }
            }   
         

            selectedReceiverColumn.forEach((columnIndex)=>{
                const receiverColumn=`pom${columnIndex + 1}Version`;
                updatedDependencies[depIndex][receiverColumn]=selectedVersion;
            });
      
            return updatedDependencies;
        });
      };
      
    
    const handleApplyAllLatestVersions = () => {
        setDependencies((prevDependencies) => {
            return prevDependencies.map((dep) => {
                const latestVersion = dep.allVersions[dep.allVersions.length - 1];
                const updatedDep = { ...dep };
                for (let i = 0; i < filePaths.length; i++) {
                    updatedDep[`pom${i + 1}Version`] = latestVersion ? latestVersion : updatedDep[`pom${i + 1}Version`] ;
                }
    
                return updatedDep;
            });
        });
    };

    const handleUndoAll = () => {
        setDependencies((prevDependencies) => {
            return prevDependencies.map((dep) => {
                const depKey = `${dep.groupId}:${dep.artifactId}`;
                const originalDepVersions = originalVersions[depKey];
                const restoredDep = { ...dep };
                filePaths.forEach((_, index) => {
                    restoredDep[`pom${index + 1}Version`] = originalDepVersions[index] || 'N/A';
                });
    
                return restoredDep;
            });
        });
    };
    
    const handleBackportHeader = (columnIndex) => {
        setDependencies((prevDependencies) => {
            return prevDependencies.map((dep) => {
                const isFiltered = searchTerm
                    ? filteredDependencies.some(
                          (filteredDep) =>
                              filteredDep.groupId === dep.groupId &&
                              filteredDep.artifactId === dep.artifactId
                      )
                    : true;
    
                if (isFiltered) {
                    const updatedDep = { ...dep };
                    if (columnIndex < filePaths.length - 1) {
                        updatedDep[`pom${columnIndex + 1}Version`] = dep[`pom${columnIndex + 2}Version`]!='' ? dep[`pom${columnIndex + 2}Version`] : updatedDep[`pom${columnIndex + 1}Version`];
                    } else {
                        if(filterEnabled){
                            const currentVersions = filePaths.map((_, fileIndex) => dep[`pom${fileIndex + 1}Version`]);
                            const lowestVersionIndex = currentVersions
                                .map(ver => dep.allVersions.indexOf(ver)) 
                                .filter(index => index !== -1) 
                                .reduce((minIndex, currIndex) => Math.min(minIndex, currIndex), Infinity); 
                            const filteredVersions = dep.allVersions.slice(
                                lowestVersionIndex + 1 < dep.allVersions.length ? lowestVersionIndex + 1 : lowestVersionIndex
                            );
        
                            updatedDep[`pom${filePaths.length}Version`] = filteredVersions.length > 0 ? filteredVersions[0] :updatedDep[`pom${filePaths.length}Version`];
                        }
                        else {
                            updatedDep[`pom${filePaths.length}Version`] = dep.allVersions[dep.allVersions.length - 1];
                        }
                    }
                    return updatedDep;
                }
    
                return dep;
            });
        });
    
        setBackportActive((prev) => {
            const updated = [...prev];
            updated[columnIndex] = true; 
            return updated;
        });
    };


    const handleUndoHeader = (columnIndex) => {
        setDependencies((prevDependencies) => {
            return prevDependencies.map((dep) => {
                const isFiltered = searchTerm
                    ? filteredDependencies.some(
                          (filteredDep) =>
                              filteredDep.groupId === dep.groupId &&
                              filteredDep.artifactId === dep.artifactId
                      )
                    : true; // If no search is applied, apply undo to all dependencies
    
                if (isFiltered) {
                    const updatedDep = { ...dep };
                    const depKey = `${dep.groupId}:${dep.artifactId}`;
                    const originalVersion = originalVersions[depKey]?.[columnIndex] || "N/A";
                    updatedDep[`pom${columnIndex + 1}Version`] = originalVersion;
                    return updatedDep;
                }
    
                return dep;
            });
        });
    
        // Reset the backport active state for the column
        setBackportActive((prev) => {
            const updated = [...prev];
            updated[columnIndex] = false;
            return updated;
        });
    };

    const handleLatestVersiontoColumn = (columnIndex) => {
        setDependencies((prevDependencies) => {
            return prevDependencies.map((dep) => {
                const isFiltered = searchTerm
                    ? filteredDependencies.some(
                          (filteredDep) =>
                              filteredDep.groupId === dep.groupId &&
                              filteredDep.artifactId === dep.artifactId
                      )
                    : true; 
    
                if (isFiltered) {
                    const latestVersion = dep.allVersions[dep.allVersions.length - 1] || "N/A";
                    return { ...dep, [`pom${columnIndex + 1}Version`]: latestVersion };
                }
    
                return dep;
            });
        });
    };
    

    const fetchPomVersion = async (filePath) => {
        try {
            const response = await fetch(`${backURL}/api/fetchPomVersionByPath`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filePath }),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch Pom version');
            }

            const version = await response.text(); 
            return version;
        } catch (error) {
            console.error('Error fetching Pom version:', error);
            return 'N/A';
        }
    };

    const fetchAllVersions = async () => {
        try {
            const updatedDependencies = await Promise.all(
                dependencies.map(async (dep) => {
                    const response = await fetch(`${backURL}/api/fetchAllVersions`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ groupId: dep.groupId, artifactId: dep.artifactId }),
                    });

                    if (!response.ok) {
                        throw new Error("Failed to fetch versions");
                    }

                    const versions = await response.json();
                    return { ...dep, allVersions: versions };
                })
            );

            setDependencies(updatedDependencies); 
            setShowAllVersions(true);
            setIsVersionsFetched(true);

        } catch (error) {
            console.error("Error fetching all versions:", error);
        }
    };

    useEffect(() => {
        if (dependencies.length > 0 && !isVersionsFetched) {
            fetchAllVersions();
        }
    }, [dependencies]); 

    const handleFileUpload = async () => {
        try {
            setIsLoading(true);
    
            const paths = filePaths.map((fileObj) => fileObj.path);
            const response = await fetch(`${backURL}/api/uploadPathForCompare`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paths),
            });
    
            if (!response.ok) {
                throw new Error('Failed to fetch dependencies');
            }
    
            const allDependencies = await response.json();
            const versions = await Promise.all(paths.map((path) => fetchPomVersion(path)));
            setV(versions);
    
            const dependenciesForEachPom = await Promise.all(
                paths.map(async (path) => {
                    const fileResponse = await fetch(`${backURL}/api/uploadPathForCompare`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify([path]),
                    });
    
                    return fileResponse.ok ? await fileResponse.json() : [];
                })
            );
    
            const enhancedDependencies = allDependencies.map((dep) => {
                const versions = paths.map((_, index) => {
                    const depsInPom = dependenciesForEachPom[index];
                    const depInFile = depsInPom.find((d) => d.groupId === dep.groupId && d.artifactId === dep.artifactId);
                    return { [`pom${index + 1}Version`]: depInFile ? depInFile.version : 'N/A' };
                });
    
                const mergedVersions = Object.assign({}, ...versions);
                const existingDep = dependencies.find((d) => d.groupId === dep.groupId && d.artifactId === dep.artifactId);
    
                return {
                    groupId: dep.groupId,
                    artifactId: dep.artifactId,
                    ...mergedVersions,
                    allVersions: existingDep ? existingDep.allVersions : [], 
                };
            });
    
            setDependencies(enhancedDependencies);
    
            const versionsMap = enhancedDependencies.reduce((acc, dep) => {
                const depKey = `${dep.groupId}:${dep.artifactId}`;
                const depVersions = paths.map((_, index) => dep[`pom${index + 1}Version`]);
                acc[depKey] = depVersions;
                return acc;
            }, {});
    
            setOriginalVersions(versionsMap);
        } catch (error) {
            console.error('Error uploading paths:', error);
        } finally {
            setIsLoading(false);
        }
    };
    

    const handleApplyChanges = async () => {
        try {
            setIsLoading(true);
    
            const modifiedDependenciesPayload = dependencies
                .filter(dep => {
                    const depKey = `${dep.groupId}:${dep.artifactId}`;
                    const originalDepVersions = originalVersions[depKey] || [];
    
                    return filePaths.some((_, index) => dep[`pom${index + 1}Version`] !== originalDepVersions[index]);
                })
                .map(dep => ({
                    groupId: dep.groupId,
                    artifactId: dep.artifactId,
                    versions: filePaths.map((_, index) => ({
                        pomFilePath: filePaths[index].path,
                        olderVersion: originalVersions[`${dep.groupId}:${dep.artifactId}`]?.[index] || "N/A",
                        version: dep[`pom${index + 1}Version`] || "N/A"
                    }))
                }));
    
            if (modifiedDependenciesPayload.length > 0) {
                console.log("Sending modified dependencies to Backend:", JSON.stringify(modifiedDependenciesPayload, null, 2));
    
                const response = await fetch(`${backURL}/api/applychangestopom`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(modifiedDependenciesPayload),
                });
    
                if (!response.ok) {
                    throw new Error(await response.text());
                }
    
                const updatedOriginalVersions = dependencies.reduce((acc, dep) => {
                    const depKey = `${dep.groupId}:${dep.artifactId}`;
                    acc[depKey] = filePaths.map((_, index) => dep[`pom${index + 1}Version`]);
                    return acc;
                }, {});
    
                setOriginalVersions(updatedOriginalVersions);
                setShowSuccessMessage(true);
                setTimeout(() => setShowSuccessMessage(false), 3000);
    
                // Generate and Save Text Report
                await generateUpdateReport(modifiedDependenciesPayload);
    
            } else {
                alert('No changes detected!');
            }
        } catch (error) {
            console.error('Error applying changes:', error);
            alert('Failed to apply changes: ' + error.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    
    const generateUpdateReport = async (modifiedDependencies) => {
        const formattedDate = new Date().toISOString().slice(0, 10);
        const formattedTime = new Date().toLocaleTimeString().replace(/:/g, '-');
        const fileName = `Update_Report_${formattedDate}_${formattedTime}.xlsx`;
    
        const saveFolderPath = filePaths[0].path.substring(0, filePaths[0].path.lastIndexOf("\\"));
        const fileNames = filePaths.map(file => file.path.split("\\").pop());
    
        const dependenciesData = modifiedDependencies.map(dep => ({
            groupId: dep.groupId,
            artifactId: dep.artifactId,
            versions: dep.versions.map(v => `${v.olderVersion} -> ${v.version}`), // Fixed field names
        }));
    
        try {
            const response = await fetch(`${backURL}/api/saveUpdateReport`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ saveFolderPath, fileName, fileNames, dependencies: dependenciesData }),
            });
    
            if (!response.ok) {
                throw new Error(await response.text());
            }
    
            alert(`Excel report saved at ${saveFolderPath}\\${fileName}`);
        } catch (error) {
            console.error("Failed to save Excel report:", error);
            alert("Failed to save the Excel report.");
        }
    };
    
    
    
    
    // function compareVersions(v1, v2) {
    //     const v1Parts = v1.split('.').map(Number);
    //     const v2Parts = v2.split('.').map(Number);

    //     for (let i = 0; i < Math.max(v1Parts.length, v2Parts.length); i++) {
    //         const num1 = v1Parts[i] || 0; // Default to 0 if missing
    //         const num2 = v2Parts[i] || 0;
    //         if (num1 > num2) return 1;
    //         if (num1 < num2) return -1;
    //     }
    //     return 0;
    // }

    function getMinVersion(dep, filePaths) {
        const versions = filePaths.map((_, fileIndex) => dep[`pom${fileIndex + 1}Version`]);
        const minVersion = versions.reduce((min, curr) => {
            return dep.allVersions.indexOf(curr) < dep.allVersions.indexOf(min) ? curr : min;
        }, versions[0]); 
    
        return minVersion;
    }

    const handleBuildProject = async () => {
        if (filePaths.length === 0 || !filePaths[0].path) {
            alert("Please upload at least one file before building.");
            return;
        }
        for (let i = 0; i < filePaths.length; i++) {
        
            const folderPath = filePaths[i].path.substring(0, filePaths[i].path.lastIndexOf("\\"));
            try {
                const response = await fetch(`${backURL}/api/buildProject`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ folderPath }),
                });
        
                const result = await response.text();
                if (!response.ok) {
                    alert(`Build failed: ${result}`);
                } 
            } catch (error) {
                console.error("Error triggering build:", error);
                alert("Failed to trigger build.");
            }
        }
    };

    const handleExport = async () => {
        if (!filterEnabled) {
            setFilterEnabled(true);
        }
    
        if (dependencies.length === 0) {
            alert("No data available to export!");
            return;
        }
    
        const firstPomPath = filePaths[0]?.path;
        if (!firstPomPath) {
            alert("No valid POM file path found.");
            return;
        }
        const saveFolderPath = firstPomPath.substring(0, firstPomPath.lastIndexOf("\\")); 
    
        const tableData = dependencies.map((dep, index) => {
            let row = {
                "Serial Number": index + 1,
                "Group ID": dep.groupId,
                "Artifact ID": dep.artifactId,
            };
    
            filePaths.forEach((_, fileIndex) => {
                const columnHeader = `D2 ${v[fileIndex]}`; 
                row[columnHeader] = dep[`pom${fileIndex + 1}Version`] || "N/A";
            });
            
    
            let defaultVersion = "---";
            if (dep.allVersions.length > 0) {
                if (filterEnabled) {
                    const minVersionIndex = dep.allVersions.indexOf(getMinVersion(dep, filePaths));
                    defaultVersion = minVersionIndex + 1 < dep.allVersions.length ? dep.allVersions[minVersionIndex + 1] : dep.allVersions[0];
                } else {
                    defaultVersion = dep.allVersions[dep.allVersions.length - 1]; 
                }
            }
    
            row["Minor Patches"] = defaultVersion;
    
            return row;
        });
    
        const worksheet = XLSX.utils.json_to_sheet(tableData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Dependencies");
    
        const columnWidths = Object.keys(tableData[0]).map((key) => ({
            wch: Math.max(
                key.length, 
                ...tableData.map((row) => (row[key] ? row[key].toString().length : 0)) 
            ) + 5, 
        }));
        worksheet["!cols"] = columnWidths;
    
       
        const now = new Date();
        const formattedDate = now.toISOString().slice(0, 10); 
        const formattedTime = now.toTimeString().split(" ")[0].replace(/:/g, "-"); 
        const fileName = `Dependency_Report_${formattedDate}_${formattedTime}.xlsx`;
    
        try {
            const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
            const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    
            const formData = new FormData();
            formData.append("file", blob, fileName);
            formData.append("directoryPath", saveFolderPath);
    
            const response = await fetch(`${backURL}/api/saveExcelFile`, {
                method: "POST",
                body: formData
            });
    
            if (!response.ok) {
                throw new Error("Failed to save Excel file.");
            }
    
            alert(`Excel report saved successfully in: ${saveFolderPath}\\${fileName}`);
        } catch (error) {
            console.error("Error saving Excel file:", error);
            alert("Failed to save the Excel file.");
        }
    };
    
  

    return (
        <>
            <Navbar />
            
            {showSuccessMessage && (
                <div className="overlay">
                    <div className="success-message">
                        Changes Applied Successfully!
                    </div>
                </div>
            )}
    
            <div className='compareandupdate-container'>
                <br/>
                <div style={{ textAlign: 'center', position: 'relative', display: 'inline-block' }}>
                    <h1 style={{ display: 'inline', color:'white' ,fontFamily: "'Alfa Slab One', cursive", letterSpacing:"1px", fontWeight:"lighter"}}>Dependency Manager</h1>
                    <span className="info-icon">🛈 
                        <span className="tooltip-text">Upload file paths to fetch, compare & update pom.xml files. <br />
                        <strong>While uploading multiple pom.xml files make sure to upload the files in an ascending order, from older version to newer version.</strong></span>
                    </span>
                </div>
                <br />
                
    
                <div className="upload-container">
                    {filePaths.map((fileObj, index) => (
                        <div key={fileObj.id} className="upload-field">
                            <label>File Path {index + 1}:</label>
                            <input
                                type="text"
                                value={fileObj.path}
                                onChange={(e) => handlePathChange(e, fileObj.id)}
                                className="upload-input"
                            />
                            {filePaths.length > 1 && (
                                <button 
                                className="remove-button" 
                                onClick={() => removeFilePathField(fileObj.id)}
                                title="Remove this file path">-</button>
                            )}
                        </div>
                    ))}
                    <button className="add-button" onClick={addFilePathField} title="Add a file path">+</button>
                    <button className="upload-button" onClick={handleFileUpload} title="Fetch Dependencies and their versions!">Fetch</button>
                </div>
    
                {isLoading && <p style={{ textAlign: 'center' }}>Loading...</p>}
    
                {filteredDependencies.length > 0 || searchTerm.length > 0 ? (
                    <><div className="table-container">

                        
                        {/* toolbar */}
                        <div className='toolbar'>

                        <button style={{
                            backgroundColor: "#1230AE",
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
                            marginLeft: "10px",
                        }} onClick={handleApplyAllLatestVersions} title="Apply Latest version to all the Dependencies!">
                            Apply Latest Versions
                        </button>

                        <button style={{
                            backgroundColor: "#1230AE",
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
                            marginLeft: "10px",
                        }} onClick={handleUndoAll} title="Get back to the original versions!">
                            Undo All
                        </button>

                            <div className="suggestions-container" style={{marginLeft:"10px"}}>
                                <input
                                    type="text"
                                    placeholder="Search by Artifact ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    className="search-bar"
                                />

                                {searchTerm.length > 0 && suggestions.length > 0 && (
                                    <ul className="suggestions-list">
                                        {suggestions.map((suggestion, index) => (
                                            <li key={index} onClick={() => handleSelectSuggestion(suggestion)}>
                                                {suggestion}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            

                            
                            
                            
                        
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
                                    gap: "8px", 
                                }}
                                title="Check for only Minor Updates!"
                            >
                                <input
                                    type="checkbox"
                                    checked={filterEnabled}
                                    onChange={(e) => setFilterEnabled(e.target.checked)}
                                    style={{
                                        width: "16px",
                                        height: "16px",
                                        accentColor: "white", 
                                        cursor: "pointer",
                                    }}
                                />
                                Minor Updates
                            </label>

                            
                        

                        <button className="apply-changes-button"  style={{
                            backgroundColor: "green",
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
                            marginLeft: "10px",
                        }} onClick={handleApplyChanges} > 
                            Apply Changes
                        </button>

                        <button className="apply-changes-button"
                                style={{
                                    backgroundColor: "#FF8C00",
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
                                    marginLeft: "10px",
                                }}
                                onClick={handleExport}
                                title="Export dependency data to Excel"
                            >
                                Export
                            </button>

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
                                    marginLeft: "10px",
                                }}
                                onClick={handleBuildProject}
                                title="Build the project!">
                                Build
                            </button>


                        </div>

                        <table className="compare-table">
                            <thead>
                                <tr>
                                    <th style={{width:"50px"}}>#</th>
                                    <th>Group ID</th>
                                    <th>Artifact ID</th>
                                    {filePaths.map((fileObj, index) => (
                                        <th key={fileObj.id}>
                                            <input 
                                                type="checkbox"
                                                onChange={()=>handleCheckboxChange(index) }title="Check for making changes to this column only!"
                                            />
                                            D2 {v[index]}
                                            <button onClick={() => handleLatestVersiontoColumn(index)} title="Apply Latest Vesrions to all the dependencies in this file only!">Latest</button>
                                            {index < filePaths.length && !backportActive[index] && (
                                                <button onClick={() => handleBackportHeader(index)} title="Backport all the versions from the next column!">←</button>
                                            )}
                                            {backportActive[index] && (
                                                    <button onClick={() => handleUndoHeader(index)} title="Undo all changes made in this column!">↻</button>
                                            )}
                                        </th>
                                    ))}
                                    <th>All Versions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDependencies.length > 0 ? (
                                    filteredDependencies.map((dep, index) => (
                                        <tr key={index}>
                                            <td style={{width:"50px"}}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={
                                                        searchTerm !== ''
                                                            ? dependencies.some((depItem, index) => depItem.artifactId === dep.artifactId && selectedRow === index)
                                                            : selectedRow === index
                                                    }
                                                    title="Check for making changes in this row only!"
                                                   
                                                    onChange={() => {
                                                        if(searchTerm != '')
                                                            for(let i=0;i<dependencies.length;i++){
                                                                if(dependencies[i].artifactId===dep.artifactId){
                                                                    setSelectedRow(i)
                                                                    break;
                                                                }
                                                            }
                                                        else
                                                            setSelectedRow(selectedRow === index ? null : index)
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                {dep.groupId}
                                            </td>
                                            <td>{dep.artifactId}</td>
                                            {filePaths.map((fileObj, fileIndex) => (
                                                <td key={fileObj.id}>
                                                    <div style={{ display: 'flex', gap: '5px' ,justifyContent:"space-between"}}>
                                                        {dep[`pom${fileIndex + 1}Version`]}
                                                        {(dep[`pom${fileIndex + 1}Version`] !== originalVersions[`${dep.groupId}:${dep.artifactId}`][fileIndex] ||
                                                        (fileIndex < filePaths.length - 1 && !backportActive[fileIndex] &&
                                                        dep[`pom${fileIndex + 1}Version`] !== dep[`pom${fileIndex + 2}Version`])) && (
                                                            <div style={{ display: 'flex', gap: '5px' }}>
                                                                {dep[`pom${fileIndex + 1}Version`] !== originalVersions[`${dep.groupId}:${dep.artifactId}`][fileIndex] && (
                                                                    <button className='row-button' title="Undo the change!" onClick={() => handleUndo(dep.groupId, dep.artifactId, fileIndex)}>↻</button>
                                                                )}
                                                                {fileIndex < filePaths.length - 1 && !backportActive[fileIndex] &&
                                                                    dep[`pom${fileIndex + 1}Version`] !== dep[`pom${fileIndex + 2}Version`] && (
                                                                        <button className='row-button' title="Backport the dependency's version from the next file!" onClick={() => handleBackport(index, fileIndex)}>←</button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            ))}
                                            <td>
                                            <select
                                                className="select-dropdown"
                                                value={
                                                    filterEnabled
                                                        ? dep.allVersions[
                                                            Math.min(
                                                                dep.allVersions.length - 1,
                                                                dep.allVersions.indexOf(getMinVersion(dep, filePaths)) + 1
                                                            )
                                                        ] || ""
                                                        : dep.allVersions[dep.allVersions.length - 1] || ""
                                                }
                                                onMouseDown={(e) => {
                                                    e.target.value = "";
                                                }}
                                                onChange={(e) => {
                                                    const newValue = e.target.value;

                                                    if (searchTerm !== "") {
                                                        for (let i = 0; i < dependencies.length; i++) {
                                                            if (dependencies[i].artifactId === dep.artifactId) {
                                                                handleVersionChange(i, newValue);
                                                                break;
                                                            }
                                                        }
                                                    } else {
                                                        handleVersionChange(index, newValue);
                                                    }
                                                }}
                                            >
                                                <option value="">...</option>

                                                {(filterEnabled
                                                    ? dep.allVersions.slice(
                                                        Math.min(
                                                            dep.allVersions.length,
                                                            dep.allVersions.indexOf(getMinVersion(dep, filePaths)) + 1
                                                        )
                                                    )
                                                    : dep.allVersions
                                                ).map((version, versionIndex) => (
                                                    <option key={versionIndex} value={version}>
                                                        {version}
                                                    </option>
                                                ))}
                                            </select>


                                            </td>


                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={filePaths.length + 3} style={{ textAlign: 'center' }}>
                                            No results found for the search term.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                    </div>
                    </>
                ) : (
                    <p style={{ textAlign: 'center', color:'white' }}>No dependencies to display.</p>
                )}
            </div>
        </>
    );
    
};

export default CompareAndUpdatePage;
