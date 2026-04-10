import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';

function App() {
  return (
    <Router>
      <div className="flex bg-background min-h-screen">
        {/* Fixed Sidebar */}
        <Sidebar />
        
        {/* Main Content Area */}
        <div className="flex-1 ml-64 flex flex-col">
          <TopHeader />
          <main className="flex-1 overflow-x-hidden overflow-y-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/records" element={<div className="p-8">My Records Pending</div>} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
