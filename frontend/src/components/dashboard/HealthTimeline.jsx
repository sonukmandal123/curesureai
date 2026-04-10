import React from 'react';
import Card from '../Card';
import { Pill, FileText, Activity, Stethoscope } from 'lucide-react';

const HealthTimeline = () => {
  const events = [
    {
      id: 1,
      date: 'Oct 24, 2026',
      time: '10:30 AM',
      type: 'Prescription Added via Telegram AI',
      doctor: 'Dr. Sarah Wilson',
      description: 'Prescribed Amoxicillin 500mg and Ibuprofen for mild throat infection.',
      icon: Pill,
      color: 'bg-secondary',
      badge: 'AI Processed'
    },
    {
      id: 2,
      date: 'Sep 15, 2026',
      time: '02:00 PM',
      type: 'Lab Report Uploaded',
      doctor: 'City Lab Diagnostics',
      description: 'Quarterly blood profile and lipid panel results attached.',
      icon: FileText,
      color: 'bg-primary'
    },
    {
      id: 3,
      date: 'Aug 02, 2026',
      time: '09:15 AM',
      type: 'General Check-up',
      doctor: 'Dr. Ramesh Patel',
      description: 'Routine physical examination. Vitals normal. Blood pressure 120/80.',
      icon: Stethoscope,
      color: 'bg-success'
    },
    {
      id: 4,
      date: 'May 10, 2026',
      time: '11:45 AM',
      type: 'ECG Scan',
      doctor: 'Dr. Anil Kumar',
      description: 'Normal sinus rhythm. No abnormalities detected.',
      icon: Activity,
      color: 'bg-warning'
    }
  ];

  return (
    <Card title="Medical History Timeline">
      <div className="relative pl-6 mt-4">
        {/* Vertical Line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100"></div>

        <div className="space-y-8">
          {events.map((event, index) => {
            const Icon = event.icon;
            return (
              <div key={event.id} className="relative group">
                {/* Timeline Dot */}
                <div className={`absolute -left-6 top-1 w-6 h-6 rounded-full border-4 border-white ${event.color} shadow-sm z-10 flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                  <div className="absolute w-10 h-10 rounded-full border border-current opacity-0 group-hover:animate-ping decoration-slice"></div>
                </div>
                
                <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 hover:shadow-md hover:bg-white hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold text-slate-800">{event.type}</h4>
                      {event.badge && (
                        <span className="px-2.5 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-semibold">
                          {event.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-700">{event.date}</p>
                      <p className="text-xs text-slate-400">{event.time}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-4 h-4 text-slate-500" />
                    <p className="text-sm text-slate-600 font-medium">{event.doctor}</p>
                  </div>
                  
                  <p className="text-sm text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-100">
                    {event.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

export default HealthTimeline;
