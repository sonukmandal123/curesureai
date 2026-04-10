import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import Auth from './pages/Auth';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? children : <Navigate to="/auth" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route 
          path="*" 
          element={
            <ProtectedRoute>
              <div className="flex bg-background min-h-screen w-full">
                <Sidebar />
                <div className="flex-1 ml-64 flex flex-col min-h-screen">
                  <TopHeader />
                  <main className="flex-1 overflow-x-hidden overflow-y-auto">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/documents" element={<Documents />} />
                      <Route path="/records" element={<div className="p-8 text-slate-500">My Records coming soon...</div>} />
                    </Routes>
                  </main>
                </div>
              </div>
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
