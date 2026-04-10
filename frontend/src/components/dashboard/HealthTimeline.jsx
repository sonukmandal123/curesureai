import React from 'react';
import Card from '../Card';
import { Pill, FileText, Activity, Stethoscope, Clock } from 'lucide-react';

const HealthTimeline = ({ records }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'Prescription': return Pill;
      case 'Lab Report': return FileText;
      case 'Scan': return Activity;
      default: return Stethoscope;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'Prescription': return 'bg-secondary';
      case 'Lab Report': return 'bg-primary';
      case 'Scan': return 'bg-warning';
      default: return 'bg-success';
    }
  };

  return (
    <Card title="Medical History Timeline">
      <div className="relative pl-6 mt-4">
        {/* Vertical Line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100"></div>

        <div className="space-y-8">
          {records && records.length > 0 ? (
            records.map((record) => {
              const Icon = getIcon(record.type);
              const color = getColor(record.type);
              const date = new Date(record.date);

              return (
                <div key={record._id} className="relative group">
                  <div className={`absolute -left-6 top-1 w-6 h-6 rounded-full border-4 border-white ${color} shadow-sm z-10 flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                  </div>
                  
                  <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 hover:shadow-md hover:bg-white hover:-translate-y-0.5 transition-all duration-300">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-slate-800">{record.title}</h4>
                        {record.aiProcessed && (
                          <span className="px-2.5 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-semibold">
                            AI Analyzed
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-slate-700">
                          {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-4 h-4 text-slate-500" />
                      <p className="text-sm text-slate-600 font-medium">{record.doctorName || 'General Practice'}</p>
                    </div>
                    
                    <p className="text-sm text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-100">
                      {record.description || `Medical ${record.type} record found in database.`}
                    </p>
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
    </Card>
  );
};

export default HealthTimeline;
