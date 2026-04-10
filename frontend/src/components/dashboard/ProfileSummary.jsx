import React, { useState } from 'react';
import { Mail, Phone, MapPin, Calendar, CreditCard, Shield, Activity } from 'lucide-react';
import Card from '../Card';

const ProfileSummary = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      
      {/* Patient Profile Card */}
      <Card className="lg:col-span-1 bg-gradient-to-br from-white to-blue-50/50">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <img 
              src="https://ui-avatars.com/api/?name=Rohan+User&background=0284c7&color=fff&size=200" 
              alt="Profile" 
              className="w-24 h-24 rounded-2xl shadow-md mb-4 border-4 border-white"
            />
            <div className="absolute -bottom-2 -right-2 bg-success text-white w-6 h-6 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
              ✓
            </div>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Rohan User</h2>
          <p className="text-sm text-primary font-medium mb-4">Patient ID: #CS-8924</p>
          
          <div className="w-full space-y-3 text-sm text-slate-600 text-left mt-2 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-400" />
              <span>rohan.user@example.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>Mumbai, India</span>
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
                <p className="text-white/80 text-sm">Last synced: 2 hours ago</p>
              </div>
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                <Activity className="w-6 h-6 text-white" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Blood Group</p>
                <p className="text-xl font-semibold">O+</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Height</p>
                <p className="text-xl font-semibold">178 cm</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Weight</p>
                <p className="text-xl font-semibold">74 kg</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Allergies</p>
                <p className="text-xl font-semibold">None</p>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-white/80" />
              <span className="text-sm font-medium">HDFC ERGO Health Insurance</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-white/80" />
              <span className="text-sm font-medium">Policy: #HDF-129384</span>
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
};

export default ProfileSummary;
