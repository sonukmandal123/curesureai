import React from 'react';
import Card from '../Card';
import { Pill, FileText, Activity, Stethoscope, Clock } from 'lucide-react';

const HealthTimeline = ({ records }) => {
  const getIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'prescription': return Pill;
      case 'report': return FileText;
      default: return Stethoscope;
    }
  };

  const getColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'prescription': return 'bg-blue-500';
      case 'report': return 'bg-purple-600';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
      <div className="flex items-center gap-3 mb-6">
        <h3 className="text-lg font-bold text-slate-800">Medical History Timeline</h3>
      </div>

      <div className="relative pl-6">
        {/* Vertical Line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100"></div>

        <div className="space-y-8">
          {records && records.length > 0 ? (
            records.map((record) => {
              const Icon = getIcon(record.type);
              const color = getColor(record.type);
              const date = record.date || new Date(record.createdAt).toLocaleDateString();

              return (
                <div key={record._id} className="relative group">
                  <div className={`absolute -left-6 top-1 w-6 h-6 rounded-full border-4 border-white ${color} shadow-sm z-10 flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                  </div>
                  
                  <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 hover:shadow-md hover:bg-white hover:-translate-y-0.5 transition-all duration-300">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-slate-800">
                          {record.type === 'prescription' ? (record.diagnosis || 'Prescription') : (record.reportType || 'Medical Report')}
                        </h4>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tight">
                          {date}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-3.5 h-3.5 text-slate-400" />
                      <p className="text-xs text-slate-600 font-semibold">{record.doctorName || 'General Practitioner'}</p>
                    </div>
                    
                    <div className="text-sm text-slate-500 bg-white p-3 rounded-xl border border-slate-100">
                      {record.type === 'prescription' ? (
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Prescribed medicines:</p>
                          <p className="font-medium text-slate-700">
                            {record.medicines?.length > 0 
                              ? record.medicines.map(m => m.name).join(', ') 
                              : record.medications?.join(', ') || 'No medications listed'}
                          </p>
                        </div>
                      ) : (
                        <p className="font-medium text-slate-700">
                          Clinical observations and findings recorded on {date}.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <Clock className="w-8 h-8 mb-2 opacity-20" />
              <p className="text-sm font-medium">No medical history found</p>
              <p className="text-xs">Timeline will populate as you upload records</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthTimeline;
