import React from 'react';
import Card from '../Card';
import { AlertCircle, TrendingUp, CheckCircle, Clock } from 'lucide-react';

const InsightsPanel = () => {
  const insights = [
    {
      id: 1,
      type: 'success',
      title: 'Stable Vitals',
      description: 'Your blood pressure has remained stable over the last 3 check-ups.',
      icon: CheckCircle,
      color: 'text-success',
      bg: 'bg-success/10',
      border: 'border-success/20'
    },
    {
      id: 2,
      type: 'warning',
      title: 'Elevated Sugar Levels',
      description: 'Slight increase in fasting blood sugar noticed in recent lab reports.',
      icon: TrendingUp,
      color: 'text-warning',
      bg: 'bg-warning/10',
      border: 'border-warning/20'
    },
    {
      id: 3,
      type: 'danger',
      title: 'Missed Follow-up',
      description: 'You missed your 6-month dental follow-up scheduled for last week.',
      icon: AlertCircle,
      color: 'text-danger',
      bg: 'bg-danger/10',
      border: 'border-danger/20'
    }
  ];

  return (
    <Card title="AI Health Insights">
      <div className="space-y-4">
        {insights.map((insight) => {
          const Icon = insight.icon;
          return (
            <div 
              key={insight.id} 
              className={`group p-4 rounded-xl border ${insight.border} ${insight.bg} flex items-start gap-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-md cursor-default`}
            >
              <div className={`p-2 rounded-full bg-white shadow-sm mt-1 transition-transform duration-300 group-hover:-rotate-6`}>
                <Icon className={`w-5 h-5 ${insight.color} transition-transform duration-300 group-hover:scale-110`} />
              </div>
              <div>
                <h4 className={`font-semibold text-slate-800 mb-1`}>{insight.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{insight.description}</p>
              </div>
            </div>
          );
        })}
      </div>
      <button className="w-full mt-6 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
        <Clock className="w-4 h-4" />
        View Past Insights
      </button>
    </Card>
  );
};

export default InsightsPanel;
