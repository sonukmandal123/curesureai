import React, { useState, useEffect } from 'react';
import { Stethoscope, Calendar, Pill, ClipboardList, ExternalLink, Loader2, Activity, User } from 'lucide-react';
import api from '../api/api';

const DoctorVisits = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVisits = async () => {
      try {
        const { data } = await api.get('/records/visits');
        setVisits(data);
      } catch (err) {
        console.error('Failed to fetch visits:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVisits();
  }, []);

  // Group visits by doctor name
  const groupedByDoctor = visits.reduce((groups, visit) => {
    const doctor = visit.doctorName || 'Unknown Doctor';
    if (!groups[doctor]) {
      groups[doctor] = [];
    }
    groups[doctor].push(visit);
    return groups;
  }, {});

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
        <p className="font-medium">Loading visit history...</p>
      </div>
    );
  }

  return (
    <div className="p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl text-white">
            <Stethoscope className="w-6 h-6" />
          </div>
          Doctor Visit Summary
        </h1>
        <p className="text-slate-500 mt-2 ml-14">
          A chronological record of all your doctor consultations, extracted automatically from your uploads.
        </p>
      </div>

      {visits.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm">
          <Stethoscope className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-700">No visits recorded yet</h3>
          <p className="text-slate-500 mt-1 max-w-sm mx-auto">
            Upload prescriptions or reports in My Records to automatically build your visit timeline.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByDoctor).map(([doctorName, doctorVisits]) => (
            <div key={doctorName} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {/* Doctor Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-primary/20">
                  {doctorName.replace(/^Dr\.?\s*/i, '').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">{doctorName}</h2>
                  <p className="text-xs text-slate-400 font-medium">{doctorVisits.length} visit{doctorVisits.length > 1 ? 's' : ''} on record</p>
                </div>
              </div>

              {/* Visits Timeline */}
              <div className="divide-y divide-slate-50">
                {doctorVisits.map((visit, idx) => {
                  const isPrescription = visit.type === 'prescription';

                  return (
                    <div key={visit._id} className="px-6 py-5 hover:bg-slate-50/50 transition-colors group">
                      <div className="flex items-start gap-4">
                        {/* Timeline Dot */}
                        <div className="flex flex-col items-center pt-1.5 shrink-0">
                          <div className={`w-3 h-3 rounded-full ring-4 ${
                            isPrescription
                              ? 'bg-primary ring-blue-50'
                              : 'bg-purple-500 ring-purple-50'
                          }`} />
                          {idx < doctorVisits.length - 1 && (
                            <div className="w-0.5 h-full min-h-[40px] bg-slate-100 mt-2" />
                          )}
                        </div>

                        {/* Visit Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            {/* Type Badge */}
                            <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-tight flex items-center gap-1.5 ${
                              isPrescription
                                ? 'bg-primary text-white'
                                : 'bg-purple-600 text-white'
                            }`}>
                              {isPrescription ? <Pill className="w-3 h-3" /> : <ClipboardList className="w-3 h-3" />}
                              {isPrescription ? 'Prescription' : 'Report'}
                            </span>

                            {/* Date */}
                            {visit.date && (
                              <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                <Calendar className="w-3.5 h-3.5" />
                                {visit.date}
                              </span>
                            )}
                          </div>

                          {/* Issue / Diagnosis */}
                          <h3 className="text-base font-bold text-slate-800 mb-1.5 group-hover:text-primary transition-colors">
                            {isPrescription
                              ? (visit.diagnosis || visit.issue || 'General Consultation')
                              : (visit.reportType || visit.diagnosis || visit.issue || 'Health Checkup')}
                          </h3>

                          {/* Medications or Report Info */}
                          {isPrescription && (visit.medicines?.length > 0 || visit.medications?.length > 0) ? (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {/* New Structured Medicines */}
                              {visit.medicines?.map((med, i) => (
                                <span key={`med-${i}`} className="px-2.5 py-1 bg-blue-50 text-primary rounded-md text-[11px] font-bold border border-blue-100 flex flex-col">
                                  <span>{med.name}</span>
                                  {med.dosage && <span className="text-[10px] opacity-70">{med.dosage}</span>}
                                </span>
                              ))}
                              {/* Legacy Medications */}
                              {(!visit.medicines || visit.medicines.length === 0) && visit.medications?.map((med, i) => (
                                <span key={`legacy-${i}`} className="px-2.5 py-1 bg-slate-50 text-slate-600 rounded-md text-[11px] font-bold border border-slate-100 italic">
                                  {med}
                                </span>
                              ))}
                            </div>
                          ) : !isPrescription && visit.reportType ? (
                            <div className="mt-2 flex items-center gap-2 text-xs text-purple-600 font-medium bg-purple-50 px-3 py-1.5 rounded-lg w-fit border border-purple-100">
                              <Activity className="w-3.5 h-3.5" />
                              {visit.reportType}
                            </div>
                          ) : null}
                        </div>

                        {/* View File Link */}
                        {visit.fileUrl && (
                          <a
                            href={visit.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-slate-300 hover:text-primary transition-all bg-white hover:bg-blue-50 rounded-xl border border-slate-100 shadow-sm shrink-0 opacity-0 group-hover:opacity-100"
                            title="View Original File"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorVisits;
