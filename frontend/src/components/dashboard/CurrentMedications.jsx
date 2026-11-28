import React from 'react';
import { Pill, Clock, Stethoscope } from 'lucide-react';

const CurrentMedications = ({ records }) => {
  // Extract all medications from ALL records that have medications
  const medicationMap = new Map();

  (records || [])
    .forEach(record => {
      // Handle new structured medicines
      if (record.medicines && record.medicines.length > 0) {
        record.medicines.forEach(med => {
          const medName = med.name?.trim();
          if (!medName) return;

          const key = medName.toLowerCase();
          if (!medicationMap.has(key)) {
            medicationMap.set(key, {
              name: medName,
              dosage: med.dosage,
              frequency: med.frequency,
              doctor: record.doctorName || 'Doctor',
              date: record.date || '',
              diagnosis: record.diagnosis || record.issue || 'General Health',
            });
          }
        });
      }
      
      // Fallback for legacy medications array if any still exist
      else if (record.medications && record.medications.length > 0) {
        record.medications.forEach(med => {
          const medName = typeof med === 'string' ? med.trim() : String(med).trim();
          if (!medName) return;

          const key = medName.toLowerCase();
          if (!medicationMap.has(key)) {
            medicationMap.set(key, {
              name: medName,
              doctor: record.doctorName || 'Doctor',
              date: record.date || '',
              diagnosis: record.diagnosis || record.issue || 'General Health',
            });
          }
        });
      }
    });

  const medications = Array.from(medicationMap.values());

  return (
    <div className="mb-6 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 flex items-center justify-between border-b border-slate-50">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg text-white">
            <Pill className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Current Medications</h3>
          {medications.length > 0 && (
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-full uppercase">
              {medications.length} active
            </span>
          )}
        </div>
      </div>

      <div className="px-5 py-4">
        {medications.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {medications.map((med, idx) => (
              <div
                key={idx}
                className="group relative flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-100 hover:border-emerald-200 hover:shadow-sm transition-all duration-200 cursor-default"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
                <span className="text-sm font-semibold text-slate-700">{med.name}</span>
                
                {/* Tooltip on hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-[11px] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-10 pointer-events-none">
                  <div className="font-bold flex items-center gap-1"><Stethoscope className="w-3 h-3" /> {med.doctor}</div>
                  {med.dosage && <div className="text-white font-semibold mt-0.5">Dosage: {med.dosage}</div>}
                  {med.frequency && <div className="text-white/90 mt-0.5">Frequency: {med.frequency}</div>}
                  {med.date && <div className="text-slate-300 flex items-center gap-1 mt-1"><Clock className="w-3 h-3" />{med.date}</div>}
                  {med.diagnosis && <div className="text-slate-300 mt-0.5">For: {med.diagnosis}</div>}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-slate-400 py-2">
            <Pill className="w-5 h-5 text-slate-300" />
            <p className="text-sm font-medium">No active medications found. Upload a prescription to see medications here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrentMedications;
