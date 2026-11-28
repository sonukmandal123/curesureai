import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Download, Eye, Shield, Clock, AlertTriangle, Loader2, Heart, ExternalLink, Activity, Droplet, User as UserIcon } from 'lucide-react';
import api from '../api/api';

const SharedRecordView = () => {
  const { shareId } = useParams();
  const [info, setInfo] = useState(null);
  const [shareData, setShareData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    const fetchShareInfo = async () => {
      try {
        const { data } = await api.get(`/share/${shareId}/info`);
        setInfo(data);
        if (!data.requiresPin) {
          fetchRecords(); // Automatically fetch if no pin required
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to fetch share info:', err);
        setError('expired');
        setLoading(false);
      }
    };
    fetchShareInfo();
  }, [shareId]);

  const fetchRecords = async (enteredPin = null) => {
    setLoading(true);
    setPinError(false);
    try {
      const { data } = await api.post(`/share/${shareId}/view`, { pin: enteredPin });
      setShareData(data);
      setError(null);
    } catch (err) {
      if (err.response?.status === 401) {
        setPinError(true);
      } else {
        setError('server');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pin.length === 4) fetchRecords(pin);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl shadow text-center max-w-sm w-full border border-slate-100">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800">Access Denied</h2>
          <p className="text-slate-500 mt-2 text-sm">This link is invalid or has expired.</p>
        </div>
      </div>
    );
  }

  if (info?.requiresPin && !shareData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500" />
          <Shield className="w-10 h-10 text-blue-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Protected Record</h2>
          <p className="text-slate-500 mb-6 text-sm">Please enter the 4-digit PIN provided by the patient to access this medical summary.</p>
          
          <form onSubmit={handlePinSubmit}>
            <input
              type="password"
              placeholder="••••"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-4 text-center text-2xl tracking-widest font-bold focus:border-blue-500 focus:ring-0 outline-none transition"
              autoFocus
            />
            {pinError && <p className="text-red-500 text-sm mt-2 font-medium">Incorrect PIN.</p>}
            <button
              type="submit"
              disabled={pin.length !== 4}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-6 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition"
            >
              Verify & View Profile
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!shareData) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans text-slate-800">
      {/* Top Banner */}
      <div className="bg-blue-600 text-white py-6 px-6 shadow-md rounded-b-3xl">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <UserIcon className="w-5 h-5 text-blue-200" />
              <p className="text-blue-100 text-sm font-medium uppercase tracking-wider">Patient Summary</p>
            </div>
            <h1 className="text-2xl font-bold">{shareData.patientName}</h1>
          </div>
          <Heart className="w-8 h-8 text-blue-300 opacity-50" />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 -mt-4 relative z-10">
        
        {/* Emergency Profile Card */}
        {(shareData.emergencyProfile?.bloodGroup || shareData.emergencyProfile?.allergies?.length > 0) && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-6 flex flex-wrap gap-6">
            {shareData.emergencyProfile.bloodGroup && (
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-50 text-red-500 rounded-xl">
                  <Droplet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Blood Group</p>
                  <p className="font-bold text-slate-700 text-lg">{shareData.emergencyProfile.bloodGroup}</p>
                </div>
              </div>
            )}
            
            {shareData.emergencyProfile.allergies?.length > 0 && (
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-50 text-amber-500 rounded-xl">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Allergies</p>
                  <p className="font-bold text-slate-700">{shareData.emergencyProfile.allergies.join(', ')}</p>
                </div>
              </div>
            )}
            
             {shareData.emergencyProfile.chronicConditions?.length > 0 && (
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-violet-50 text-violet-500 rounded-xl">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Chronic Conditions</p>
                  <p className="font-bold text-slate-700">{shareData.emergencyProfile.chronicConditions.join(', ')}</p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-6">
          <h3 className="font-bold text-slate-400 uppercase tracking-widest text-sm pl-2">Medical Timeline ({shareData.records.length})</h3>
          
          {shareData.records.map((record, index) => (
            <div key={record.id} className="bg-white border text-left border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-slate-50 border-b border-slate-100 px-5 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${record.type === 'prescription' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 capitalize leading-tight">{record.type} {record.reportType ? `- ${record.reportType}` : ''}</h4>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{record.date || 'Unknown Date'} • {record.doctorName || 'Unknown Doctor'}</p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                {record.diagnosis && (
                  <div className="mb-5">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Diagnosis / Issue</p>
                    <p className="font-semibold text-slate-800 text-lg">{record.diagnosis}</p>
                  </div>
                )}

                {(record.medicines?.length > 0 || record.medications?.length > 0) && (
                  <div className="mb-4">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Prescribed Medicines</p>
                    <div className="space-y-2">
                      {/* New Structured Medicines */}
                      {record.medicines?.map((med, idx) => (
                         <div key={idx} className="flex justify-between items-start bg-slate-50 p-3 rounded-lg border border-slate-100">
                           <div>
                             <p className="font-bold text-slate-800">{med.name}</p>
                             {(med.frequency || med.duration) && (
                                <p className="text-xs text-slate-500 mt-0.5">{med.frequency} {med.duration && `• ${med.duration}`}</p>
                             )}
                           </div>
                           {med.dosage && (
                             <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded text-xs font-bold shrink-0">{med.dosage}</span>
                           )}
                         </div>
                      ))}
                      
                      {/* Legacy String Medications */}
                      {(!record.medicines || record.medicines.length === 0) && record.medications?.map((med, idx) => (
                        <div key={`legacy-${idx}`} className="bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                          <p className="font-bold text-slate-700">{med}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* View Original Scan Fallback */}
                {record.fileUrl && (
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <a 
                      href={record.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 bg-white text-slate-600 border border-slate-300 rounded-xl hover:bg-slate-50 transition font-bold text-sm"
                    >
                      <Eye className="w-4 h-4 text-slate-400" />
                      View Original Scan
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      <div className="text-center mt-12 mb-6">
        <p className="text-xs font-medium text-slate-400 flex items-center justify-center gap-1.5">
          <Shield className="w-3.5 h-3.5" /> Securely shared via CureSure
        </p>
      </div>
    </div>
  );
};

export default SharedRecordView;
