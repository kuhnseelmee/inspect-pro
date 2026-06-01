import Layout from "./Layout.jsx";
import Login from "./Login.jsx";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { generateRoutes, PAGE_NAMES } from "@/utils/routes.jsx";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = PAGE_NAMES.find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || PAGE_NAMES[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected routes - all wrapped in ProtectedRoute and Layout */}
            <Route path="/*" element={
                <ProtectedRoute>
                    <Layout currentPageName={currentPage}>
                        <Routes>
                            {generateRoutes()}
                        </Routes>
                    </Layout>
                </ProtectedRoute>
            } />
        </Routes>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}