import React, { useState } from 'react'
//import Navbar from '../component/Navbar';
import Tree from 'react-d3-tree';
import './tree.css'
import TreeRender from './Tree';
import { useNavigate } from 'react-router-dom';
const DependencyTreePage = () => {
 
    const [selectedFile, setSelectedFile] = useState(null);
    const [treeData, setTreeData] = useState(null);
    const [ DependencyList,setDependencyList] = useState(null);
    const navigate = useNavigate();
 
 
    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
      };
   
    function transformOrgChart(node) {
        return {
          name: node.artifactId,
          children: node.child.map(transformOrgChart)
        };
    }
 
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
          alert("Please select a file first.");
          return;
        }
   
        const formData = new FormData();
        formData.append("file", selectedFile);
   
        try {
          const response = await fetch("/DependencyManager/api/dependencyTree", {
            method: "POST",
            body: formData,
          });
   
          if (!response.ok) {
            throw new Error("Failed to fetch dependency tree");
          }
   
          const data = await response.json();
 
          const reformedData = transformOrgChart(data);
          console.log(reformedData)
          setTreeData(reformedData);
          setDependencyList(reformedData.children);
        } catch (error) {
          console.error("Error:", error);
        }
    };
 
    const renderCustomNode = ({ nodeDatum ,toggleNode }) => (
        <g>
          <circle r={16} fill="#005792" stroke="#00bcd4" strokeWidth={3} onClick={() => toggleNode()}/>
          <foreignObject width={120} height={80} x={20} y={-20}>
            <div
              style={{
                backgroundColor: '#005792',
                color: '#e4f1fe',
                border: '1px solid #00bcd4',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '14px',
              }}
            >
              {nodeDatum.name}
            </div>
          </foreignObject>
        </g>
      );
 
      const divider = (index) => {
        const temp = {
          name: treeData.name,
          children: DependencyList.slice(index * 5, (index + 1) * 5),
        };
        return temp;
      };
     
 
   
  return (
    <>
        
        <div style={{background:"#282b30" , color:"whitesmoke",minHeight:"90vh"}}>
          <br />
        <h1>Dependency Tree Analyzer</h1>
        <br />
        {!treeData ?(
          <form
            onSubmit={handleSubmit}
            style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            textAlign: "center",
            }}
        >
            <span
            style={{
                color: "wheat",
                marginRight: "20px",
                fontSize: "1.2rem",
                fontWeight: "bold",
            }}
            >
            Enter File
            </span>
 
            <input
            type="file"
            id="fileInput"
            className="form-control me-3"
            style={{
                width: "60%",
                backgroundColor: "#1e2124",
                color: "whitesmoke",
                border: "1px solid #e4f1fe",
                borderRadius: "8px",
                marginRight: "10px", // Adding margin for spacing between input and button
            }}
            onChange={handleFileChange}
            />
 
            <button
            className="btn"
            style={{
                backgroundColor: "tomato ",
                border: "1px solid red",
                color: "whitesmoke",
                padding: "10px 20px",
                borderRadius: "8px",
                fontSize: "1rem",
            }}
            type="submit"
            >
            Submit
            </button>
        </form>)
        :<div style={{ textAlign:"right" }}>
          <button style={{backgroundColor:"#1e2124", color:"whitesmoke"}} className='btn' onClick={()=>{ window.location.reload()}}>Refresh 🔴</button>
        </div>}
        <br />
     
        {
          treeData && Object.keys(treeData).length  &&(
            <>
              <TreeRender treeData={treeData} DependencyList={DependencyList}/>
            </>
          )
        }
      </div>
    </>
  )
}
 
export default DependencyTreePage
