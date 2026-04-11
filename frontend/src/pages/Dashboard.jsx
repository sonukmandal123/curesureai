import React, { useState, useEffect } from 'react';
import ProfileSummary from '../components/dashboard/ProfileSummary';
import HealthTimeline from '../components/dashboard/HealthTimeline';
import InsightsPanel from '../components/dashboard/InsightsPanel';
import CurrentMedications from '../components/dashboard/CurrentMedications';
import ShareRecordModal from '../components/dashboard/ShareRecordModal';
import api from '../api/api';
import { Loader2 } from 'lucide-react';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [records, setRecords] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showShare, setShowShare] = useState(false);

  const tabs = ['Overview', 'Medical Records', 'Procedures', 'Appointments', 'Documents'];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        setUser(userInfo);

        // Parallel fetching
        const [recordsRes, userRes, insightsRes] = await Promise.all([
          api.get('/records'),
          api.get('/users/me'),
          api.get('/records/insights')
        ]);

        setRecords(recordsRes.data);
        setUser(userRes.data);
        setInsights(insightsRes.data);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
        <p className="font-medium">Synthesizing health data...</p>
      </div>
    );
  }

  return (
    <div className="p-8 pb-20">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Welcome Back, <span className="text-primary">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-500 mt-1">Here is what's happening with your health today.</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => setShowShare(true)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            Share Record
          </button>
          <button 
            onClick={() => window.location.href = '/documents'}
            className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors shadow-sm shadow-primary/30"
          >
            + Upload Record
          </button>
        </div>
      </div>

      <ProfileSummary user={user} />

      {/* Current Medications */}
      <CurrentMedications records={records} />

      {/* Tabs Section */}
      <div className="mb-6 border-b border-slate-200">
        <div className="flex space-x-8 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 relative text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab 
                  ? 'text-primary' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Timeline + AI Insights */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <HealthTimeline records={records} />
          </div>
          <div className="lg:col-span-1">
            <InsightsPanel insights={insights} />
          </div>
        </div>
      )}

      {activeTab !== 'Overview' && (
        <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-100 border-dashed">
          {activeTab} content will populate here based on database records.
        </div>
      )}

      {/* Share Modal */}
      <ShareRecordModal isOpen={showShare} onClose={() => setShowShare(false)} />
    </div>
  );
};

export default Dashboard;
