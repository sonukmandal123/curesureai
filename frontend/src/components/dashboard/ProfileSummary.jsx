import React from 'react';
import { Mail, Phone, MapPin, Activity, Shield, CreditCard, Calendar } from 'lucide-react';
import Card from '../Card';
import { calculateAge } from '../../utils/dateUtils';

const ProfileSummary = ({ user }) => {
  if (!user) return null;

  const age = calculateAge(user.dob);

  // Helper for empty fields
  const renderValue = (val) => val || <span className="text-slate-400 italic font-normal">Not provided</span>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

      {/* Patient Profile Card */}
      <Card className="lg:col-span-1 bg-gradient-to-br from-white to-blue-50/50">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0284c7&color=fff&size=200`}
              alt="Profile"
              className="w-24 h-24 rounded-2xl shadow-md mb-4 border-4 border-white"
            />
            <div className="absolute -bottom-2 -right-2 bg-success text-white w-6 h-6 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
              ✓
            </div>
          </div>
          <h2 className="text-xl font-bold text-slate-800">{user.name}</h2>
          <p className="text-sm text-primary font-medium mb-4">Patient ID: #CS-{user._id.slice(-4).toUpperCase()}</p>

          <div className="w-full space-y-3 text-sm text-slate-600 text-left mt-2 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-400" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{user.phone || <span className="text-slate-400 italic">Not provided</span>}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{age}{typeof age === 'number' ? ' years old' : ''}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span className="truncate">{user.address || <span className="text-slate-400 italic">Not provided</span>}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Medical Summary Card */}
      <Card className="lg:col-span-2 bg-gradient-to-r from-primary to-secondary text-white border-none shadow-lg">
        <div className="h-full flex flex-col justify-between">
          <div className="w-full">
            <div className="flex justify-between items-start mb-6 w-full">
              <div>
                <h3 className="text-xl font-bold text-white mb-1 w-full text-left">Health Overview</h3>
                <p className="text-white/80 text-sm text-left">Real-time health telemetry active</p>
              </div>
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                <Activity className="w-6 h-6 text-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 w-full">
              {/* Blood Group */}
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 text-left">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Blood Group</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold bg-white text-primary px-2 py-0.5 rounded-lg shadow-sm">
                    {user.bloodGroup || '--'}
                  </span>
                </div>
              </div>

              {/* Allergies */}
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 text-left md:col-span-1">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Allergies</p>
                <div className="flex flex-wrap gap-1.5 min-h-[2rem]">
                  {user.allergies && user.allergies.length > 0 ? (
                    user.allergies.map((a, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white/20 rounded-md text-[11px] font-medium border border-white/10">
                        {a}
                      </span>
                    ))
                  ) : (
                    <span className="text-white/60 text-xs italic">Not provided</span>
                  )}
                </div>
              </div>

              {/* Chronic Conditions */}
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 text-left md:col-span-2">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Chronic Conditions</p>
                <div className="flex flex-wrap gap-1.5 min-h-[2rem]">
                  {user.chronicConditions && user.chronicConditions.length > 0 ? (
                    user.chronicConditions.map((c, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white/20 rounded-md text-[11px] font-medium border border-white/10">
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-white/60 text-xs italic">Not provided</span>
                  )}
                </div>
              </div>

              {/* Insurance Info */}
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 text-left md:col-span-2">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Insurance Provider</p>
                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-white/70" />
                  <p className="text-sm font-semibold truncate">
                    {renderValue(user.insuranceProvider)}
                  </p>
                </div>
              </div>

              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 text-left md:col-span-2">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Insurance ID</p>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-white/70" />
                  <p className="text-sm font-semibold truncate">
                    {renderValue(user.insuranceId)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-white/20 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-white/60">Verified by CureSure AI</span>
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
};

export default ProfileSummary;
