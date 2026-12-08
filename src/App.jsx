// src/App.jsx
import { useState, useEffect } from 'react';
import { BrowserRouter, Route, Link, Routes, useLocation } from 'react-router-dom';
import mapApps from './maps/config';
import './App.css'; // Import the CSS file for styling

function AppContent() {
    const location = useLocation();
    const [expandedGroups, setExpandedGroups] = useState({
        'ČEPS': false,
        '3DFLUS CCN': false,
        '3DFLUS': false,
        'GeoParquet': false,
        'InSAR Bridges': false,
        'Other': false,
        'GDA Water': false,
        'TiTiler DEMO': false,
        'Tileserver-RS': false,
        '3d Terrain': false,
    });
    // Collapse the map navigation to a narrow rail so the map gets nearly the
    // full viewport.
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    const toggleGroup = (category) => {
        setExpandedGroups(prev => ({
            ...prev,
            [category]: !prev[category]
        }));
    };
    
    // Group maps by category
    const groupedMaps = mapApps.reduce((acc, app) => {
        const category = app.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(app);
        return acc;
    }, {});

    // Define group order
    const groupOrder = ['ČEPS', '3DFLUS CCN', 'InSAR Bridges', 'GDA Water', '3DFLUS', 'GeoParquet', 'TiTiler DEMO', 'Tileserver-RS', '3d Terrain', 'Other'];
    const sortedGroups = groupOrder.filter(g => g in groupedMaps);

    // Auto-expand group when path changes
    useEffect(() => {
        const currentMap = mapApps.find(app => app.path === location.pathname);
        if (currentMap && !expandedGroups[currentMap.category]) {
            setExpandedGroups(prev => ({
                ...prev,
                [currentMap.category]: true
            }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname]);

    return (
        <div className="app-container">
            <nav className={`sidebar${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
                <div className="sidebar-header">
                    {!sidebarCollapsed && (
                        <h1><Link to="/">Sandbox</Link></h1>
                    )}
                    <button
                        type="button"
                        className="sidebar-toggle"
                        onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
                        aria-expanded={!sidebarCollapsed}
                        aria-controls="map-navigation"
                        aria-label={sidebarCollapsed ? 'Expand map navigation' : 'Minimize map navigation'}
                        title={sidebarCollapsed ? 'Expand map navigation' : 'Minimize map navigation'}
                    >
                        {sidebarCollapsed ? '»' : '«'}
                    </button>
                </div>
                <div id="map-navigation" className="sidebar-nav" hidden={sidebarCollapsed}>
                    {sortedGroups.map((category) => (
                        <div key={category} className="map-group">
                            <button
                                className="group-title-btn"
                                onClick={() => toggleGroup(category)}
                            >
                                <span className="group-chevron">{expandedGroups[category] ? '▼' : '▶'}</span>
                                <span className="group-title-text">{category}</span>
                            </button>
                            {expandedGroups[category] && (
                                <ul>
                                    {groupedMaps[category].map((app) => (
                                        <li key={app.path} className={location.pathname === app.path ? 'active' : ''}>
                                            <Link to={app.path}>{app.name}</Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            </nav>
            <main className="main-content">
                <Routes>
                    {mapApps.map((app) => (
                        <Route key={app.path} path={app.path} element={<app.component />} />
                    ))}
                </Routes>
            </main>
        </div>
    );
}

function App() {
    const basename = window.VITE_BASE && window.VITE_BASE !== '/' ? window.VITE_BASE : '/';
    
    return (
        <BrowserRouter basename={basename}>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;
