import React, { useEffect, useState } from "react";
  import Tree from "react-d3-tree"; // Assuming you're using react-d3-tree
  import './tree.css'
  const TreeRender = ({ treeData, DependencyList }) => {
    const [tree, setTree] = useState(null)
    const [currentPage, setCurrentPage] = useState(0); // Track current page
    const dependenciesPerPage = 5; // Number of dependencies per page
    const [str, setStr] = useState("");
    const [path, setPath] = useState([]);
    const [depList , setDepList]= useState(null);
 
    useEffect(()=>{
    setTree(treeData);
      setDepList(DependencyList);
      setStr(treeData.name+" > ");
      setPath([treeData.name])
    },[])
 
    // Function to calculate paginated data
    const getPaginatedData = () => {
      const startIndex = currentPage * dependenciesPerPage;
      const endIndex = startIndex + dependenciesPerPage;
      return depList.slice(startIndex, endIndex);
    };
 
    // Pagination control handlers
    const handlePrevious = () => {
      if (currentPage > 0) setCurrentPage(currentPage - 1);
    };
 
    const handleNext = () => {
      if ((currentPage + 1) * dependenciesPerPage < depList.length) {
        setCurrentPage(currentPage + 1);
      }
    };
 
    const handleNodeClick = (nodeDatum) => {
      setTree(nodeDatum)
      setDepList(nodeDatum.children);
      setCurrentPage(0)
      setPath([...path, nodeDatum.name]);
      // console.log('Node clicked:', nodeDatum);
    };
 
    const renderCustomNode = ({ nodeDatum ,toggleNode }) => (
      <g onClick={() => handleNodeClick(nodeDatum)}>
        <circle r={16} fill="#005792" stroke="#00bcd4" strokeWidth={3} onClick={() => toggleNode()}/>
        <foreignObject width={120} height={80} x={20} y={-20}>
          <div
            style={{
              backgroundColor: '  #4a4c51',
              // color: '#e4f1fe',
              color:'whitesmoke',
              border: '1px solid #2e3136',
              borderRadius: '4px',
              padding: '4px 8px',
              fontSize: '14px',
              fontFamily:"arial"
              // fontWeight:"bold"
            }}
          >
            {nodeDatum.name}
          </div>
        </foreignObject>
      </g>
    );
 
    const divider = (currentPage) => {
 
      return {
        name: tree.name,
        children: depList.slice(currentPage * dependenciesPerPage, (currentPage + 1) * dependenciesPerPage),
      };
 
    };
 
    const TreeNav = async (node, index)=>{
 
      if(index === 0){
        setTree(treeData);
        console.log(treeData)
        return;
      }
 
      for(let i=0;i<index;i++){
 
      }
 
    }
 
    return (
    <>
        {tree && Object.keys(tree).length && (
          <>
            <div style={{ textAlign: "center", marginTop: "20px",width:"100%" }}>
              <button
              onClick={handlePrevious}
              disabled={currentPage === 0}
              style={{ marginRight: "10px" }}
              className="btn btn-secondary"
              >
                Previous
              </button>
              <span style={{ color: "wheat", fontWeight: "bold" }}>
              Page {currentPage + 1} of {Math.ceil(depList.length / dependenciesPerPage)}
              </span>
              <button
              onClick={handleNext}
              disabled={(currentPage + 1) * dependenciesPerPage >= depList.length}
              style={{ marginLeft: "10px" }}
              className="btn btn-secondary"
              >
              Next ➡️
              </button>
            </div>
            <br />
            <hr />    
 
            <div style={{width:"90%",height:"90vh"}}>
 
            {/* {str} */}
            {
              path.map((item,index)=>(
                <span onClick={()=>{TreeNav(item,index)}}>{item} ➡️ </span>
              ))
            }
 
              <Tree
                data={divider(currentPage)}
                pathFunc="step"
                orientation="vertical"
                separation={{ siblings: 2, nonSiblings: 2 }}
                translate={{ x: 800, y: 150 }}
                renderCustomNodeElement={renderCustomNode}
                initialDepth={1}
                allowForeignObjects={true}
                rootNodeClassName="node__root"
                branchNodeClassName="rd3t-node"
                leafNodeClassName="rd3t-leaf-node"            
                />
              </div>
 
          </>
        )}
    </>
    );
  };
 
  export default TreeRender;
 
