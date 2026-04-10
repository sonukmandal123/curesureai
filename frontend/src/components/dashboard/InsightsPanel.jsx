import React from 'react';
import Card from '../Card';
import { AlertCircle, TrendingUp, CheckCircle, Clock, Sparkles } from 'lucide-react';

const InsightsPanel = ({ insights }) => {
  const getStyle = (type) => {
    switch (type) {
      case 'success':
        return { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', border: 'border-success/20' };
      case 'danger':
        return { icon: AlertCircle, color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/20' };
      case 'warning':
      default:
        return { icon: TrendingUp, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' };
    }
  };

  return (
    <Card 
      title={
        <div className="flex items-center gap-2">
          <span>AI Health Insights</span>
          <Sparkles className="w-4 h-4 text-secondary animate-pulse" />
        </div>
      }
    >
      <div className="space-y-4">
        {insights && insights.length > 0 ? (
          insights.map((insight, idx) => {
            const style = getStyle(insight.type);
            const Icon = style.icon;
            return (
              <div 
                key={idx} 
                className={`group p-4 rounded-xl border ${style.border} ${style.bg} flex items-start gap-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-md cursor-default`}
              >
                <div className={`p-2 rounded-full bg-white shadow-sm mt-1 transition-transform duration-300 group-hover:-rotate-6`}>
                  <Icon className={`w-5 h-5 ${style.color} transition-transform duration-300 group-hover:scale-110`} />
                </div>
                <div>
                  <h4 className={`font-semibold text-slate-800 mb-1`}>{insight.title}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{insight.description}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 text-slate-400">
            <p className="text-sm">No insights available yet.</p>
            <p className="text-xs">Upload more records for AI analysis.</p>
          </div>
        )}
      </div>
      <button className="w-full mt-6 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
        <Clock className="w-4 h-4" />
        Refresh AI Scan
      </button>
    </Card>
  );
};

export default InsightsPanel;
