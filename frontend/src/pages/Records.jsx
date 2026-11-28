import React, { useState, useEffect } from 'react';
import { Pill, User, Calendar, ExternalLink, FileText, Loader2, Plus, Activity, ClipboardList, Filter } from 'lucide-react';
import Card from '../components/Card';
import UploadRecordForm from '../components/records/UploadRecordForm';
import api from '../api/api';

const Records = () => {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [filter, setFilter] = useState('all'); // all, prescription, report
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const fetchRecords = async () => {
    try {
      const { data } = await api.get('/records');
      setRecords(data);
      setFilteredRecords(data);
    } catch (err) {
      console.error('Failed to fetch records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredRecords(records);
    } else {
      setFilteredRecords(records.filter(r => (r.type || 'report') === filter));
    }
  }, [filter, records]);

  const handleUploadSuccess = (newRecord) => {
    setRecords([newRecord, ...records]);
    setShowUpload(false);
  };

  const categories = [
    { id: 'all', name: 'All Records', icon: Filter },
    { id: 'prescription', name: 'Prescriptions', icon: Pill },
    { id: 'report', name: 'Lab Reports', icon: ClipboardList },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
        <p className="font-medium">Curating your medical history...</p>
      </div>
    );
  }

  return (
    <div className="p-8 pb-20">
      {/* Header Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Personal Medical Archive</h1>
          <p className="text-slate-500 mt-1">Smart classification for your prescriptions and lab reports.</p>
        </div>
        
        <button 
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/25 self-start"
        >
          {showUpload ? 'Close' : <Plus className="w-5 h-5" />}
          {showUpload ? 'Cancel Scan' : 'New Smart Scan'}
        </button>
      </div>

      {/* Upload Section */}
      {showUpload && (
        <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
          <UploadRecordForm onUploadSuccess={handleUploadSuccess} />
        </div>
      )}

      {/* Filter Section */}
      <div className="flex gap-2 mb-8 overflow-x-auto no-scrollbar pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
              filter === cat.id 
                ? 'bg-primary border-primary text-white shadow-md' 
                : 'bg-white border-slate-200 text-slate-500 hover:border-primary/30 hover:bg-slate-50'
            }`}
          >
            <cat.icon className="w-4 h-4" />
            {cat.name}
          </button>
        ))}
      </div>

      {/* Records Grid */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 border-dashed shadow-sm">
          <Activity className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-700">No {filter !== 'all' ? filter : ''} records found</h3>
          <p className="text-slate-500 mt-1 max-w-xs mx-auto">Upload a medical document to see AI-driven insights and categorization.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecords.map((record) => {
            const isPrescription = (record.type || 'report') === 'prescription';
            
            return (
              <Card key={record._id} className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-none ring-1 ring-slate-100 overflow-hidden">
                <div className="p-6">
                  {/* Card Header & Badge */}
                  <div className="flex justify-between items-start mb-6">
                    <div className={`px-4 py-1.5 rounded-full text-[12px] font-black uppercase tracking-tighter flex items-center gap-2 shadow-sm ${
                      isPrescription 
                        ? 'bg-primary text-white' 
                        : 'bg-purple-600 text-white'
                    }`}>
                      {isPrescription ? <Pill className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                      <span>{isPrescription ? 'Prescription' : 'Medical Report'}</span>
                    </div>
                    
                    <a 
                      href={record.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 text-slate-400 hover:text-primary transition-all bg-slate-50 hover:bg-white rounded-xl border border-slate-100 shadow-sm"
                      title="View Original File"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Classification Specific Content */}
                  <div className="mb-4">
                    <h3 className="text-xl font-extrabold text-slate-800 leading-tight mb-2 group-hover:text-primary transition-colors">
                      {isPrescription 
                        ? (record.diagnosis || 'General Prescription')
                        : (record.reportType || 'Health Report')}
                    </h3>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                      <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-white transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <span className="font-medium">{record.doctorName || 'General Practitioner'}</span>
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                      <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-white transition-colors">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <span>{record.date || new Date(record.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Conditional Footer Rendering */}
                  <div className="border-t border-slate-50 pt-5 mt-4 group-hover:border-primary/10 transition-colors">
                    {isPrescription ? (
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Medication Regimen</p>
                        <div className="flex flex-wrap gap-2">
                          {record.medicines && record.medicines.length > 0 ? (
                            record.medicines.map((med, idx) => (
                              <div key={idx} className="flex flex-col gap-0.5 px-3 py-2 bg-slate-50 text-slate-600 rounded-lg border border-slate-100 group-hover:bg-white group-hover:border-primary/20">
                                <span className="text-xs font-bold text-slate-800">{med.name}</span>
                                {med.dosage && <span className="text-[10px] text-primary font-medium">{med.dosage}</span>}
                              </div>
                            ))
                          ) : record.medications && record.medications.length > 0 ? (
                             record.medications.map((med, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold border border-slate-100 group-hover:bg-white group-hover:border-primary/20">
                                {med}
                              </div>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400 italic font-medium">Please refer to the original file for medications.</span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 group-hover:bg-white group-hover:border-purple-100 transition-all">
                        <p className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-2">
                          <Activity className="w-3.5 h-3.5 text-purple-600" />
                          Detailed Findings
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium">Please refer to the uploaded document for clinical observations and results.</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Records;
