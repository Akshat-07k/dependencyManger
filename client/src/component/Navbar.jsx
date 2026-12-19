import React from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';


const Navbar = () => {

    // const backURL = process.env.REACT_APP_LinkAPI || "/DependencyManager";


    const handleMavenRepoClick = () => {
        window.open("https://mvnrepository.com", "_blank");
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <strong style={{color: 'white'}}>Maven</strong>
                <ul className="navbar-list">
                    <li className="navbar-item" onClick={handleMavenRepoClick}>
                        <span title="Open Maven Repository" style={{color:"white"}}>Maven Repo ↗</span>
                    </li>
                    <li className="navbar-item">
                        <NavLink to="/DependencyManager/view-report" className="navbar-link" title="" activeclassname="active" >Report View</NavLink>
                    </li>
                    <li className="navbar-item">
                        <NavLink to="/DependencyManager/Dependency-manager" className="navbar-link" title="Manage project dependencies" activeclassname="active" >Dependency Manager</NavLink>
                    </li>
                    <li className="navbar-item">
                        <NavLink to="/DependencyManager/hierarchy" className="navbar-link" title="View project hierarchy" activeclassname="active">Hierarchy Manager</NavLink>
                    </li>
                </ul>
            </div>
            
        </nav>
    );
}

export default Navbar;
