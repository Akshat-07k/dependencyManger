import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import './App.css';
import HierachyPage from './pages/hierarchyPage/HierarchyPage';
import CompareAndUpdatePage from './pages/comparePage/CompareAndUpdatePage';
import ViewReportPage from './pages/reportPage/ViewReportPage';
// import DependencyTreePage from './TransitiveTree/DependencyTreePage';

function App() {

  return (
    <Router>
      
          <Routes>
            <Route path="/DependencyManager" element={<Navigate to="/DependencyManager/Dependency-manager" />} />
            <Route path={`/DependencyManager/Dependency-manager`} element={<CompareAndUpdatePage />} />

            <Route path={`/DependencyManager/hierarchy`} element={<HierachyPage />} />
            <Route path={`/DependencyManager/view-report`} element={<ViewReportPage />} />

            {/* <Route path="/dependencytree" element={<DependencyTreePage />} /> */}
          </Routes>
        
    </Router>
  );
}

export default App;
