import React from 'react';
import { Mail, Phone, MapPin, Activity, Shield, CreditCard } from 'lucide-react';
import Card from '../Card';

const ProfileSummary = ({ user, stats }) => {
  if (!user) return null;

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
              <span>{user.phone || '+91 User Not Set'}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{user.address || 'Location Hidden'}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Medical Summary Card */}
      <Card className="lg:col-span-2 bg-gradient-to-r from-primary to-secondary text-white border-none shadow-lg">
        <div className="h-full flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Health Overview</h3>
                <p className="text-white/80 text-sm">Real-time health telemetry active</p>
              </div>
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                <Activity className="w-6 h-6 text-white" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Blood Group</p>
                <p className="text-xl font-semibold">{stats?.bloodGroup || 'O+'}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Allergies</p>
                <p className="text-xl font-semibold truncate" title={stats?.allergies?.join(', ') || 'None'}>
                  {stats?.allergies?.length > 0 ? stats.allergies[0] : 'None'}
                </p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Conditions</p>
                <p className="text-xl font-semibold truncate">
                  {stats?.conditions?.length > 0 ? stats.conditions[0] : 'None'}
                </p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Insurance</p>
                <p className="text-xl font-semibold truncate">{stats?.insurance || 'None'}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-white/80" />
              <span className="text-sm font-medium">Verified by CureSure AI</span>
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
};

export default ProfileSummary;
