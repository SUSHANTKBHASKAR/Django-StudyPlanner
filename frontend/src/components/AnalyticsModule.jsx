import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Bell, CheckCircle2, ShieldAlert, Clock, Cpu } from 'lucide-react';
import api from '../api';

export default function AnalyticsModule() {
  const [pandasReport, setPandasReport] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [resReport, resNotifs] = await Promise.all([
        api.get('/analytics/pandas-report/'),
        api.get('/analytics/notifications/')
      ]);
      setPandasReport(resReport.data);
      setNotifications(resNotifs.data.notifications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAllRead() {
    try {
      await api.post('/analytics/notifications/');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">Pandas & NumPy Analytical Engine</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-indigo-600" />
              <span>Statistical Inference</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Data aggregation and numerical variance tracking across study duration and focus scores.
          </p>
        </div>

        {notifications.some(n => !n.is_read) && (
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition-colors self-start sm:self-center"
          >
            Mark Notifications as Read
          </button>
        )}
      </div>

      {/* Pandas / NumPy Statistical KPI Summary */}
      {pandasReport?.has_data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">NumPy Mean Duration</span>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {pandasReport.mean_session_duration_mins} <span className="text-xs font-normal text-slate-400">mins</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                Std Dev: &plusmn;{pandasReport.std_session_duration}m
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">NumPy Avg. Focus Score</span>
              <div className="text-2xl font-black text-indigo-600 mt-1">
                {pandasReport.mean_productivity_rating} <span className="text-xs font-normal text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                Variance: {pandasReport.variance_rating}
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duration vs. Distraction</span>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {pandasReport.correlation_duration_distraction}
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Linear Pearson Coefficient
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Procrastination Index</span>
              <div className="text-2xl font-black text-rose-600 mt-1">
                {pandasReport.procrastination_index} <span className="text-xs font-normal text-slate-400">/ 100</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Friction & Overdue Weighted
              </span>
            </div>
          </div>

          {/* Subject Aggregation Table (Pandas groupby) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-4 sm:p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Course Allocation & Efficiency (Pandas GroupBy)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 font-bold">Course Code</th>
                    <th className="py-2.5 font-bold">Course Name</th>
                    <th className="py-2.5 font-bold">Total Time</th>
                    <th className="py-2.5 font-bold">Avg. Focus</th>
                    <th className="py-2.5 font-bold">Distractions</th>
                    <th className="py-2.5 font-bold">Sessions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pandasReport.subject_stats?.map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3 font-mono font-bold text-slate-800">{s.subject__code}</td>
                      <td className="py-3 font-medium text-slate-700">{s.subject__name}</td>
                      <td className="py-3 font-bold text-indigo-600">{s.total_hours} hrs</td>
                      <td className="py-3 text-slate-800">⭐ {s.avg_rating}</td>
                      <td className="py-3 text-rose-600 font-semibold">{s.total_distractions}</td>
                      <td className="py-3 text-slate-500">{s.session_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Daily Moving Average (Pandas rolling mean) */}
          {pandasReport.daily_trend?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Daily Study Output & 3-Day Moving Average</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 pt-2">
                {pandasReport.daily_trend.map((d, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-2xl border text-center space-y-1">
                    <div className="text-[10px] text-slate-400 font-mono">{d.date}</div>
                    <div className="text-base font-black text-slate-900">{d.hours}h</div>
                    <div className="text-[10px] text-indigo-600 font-semibold">Avg: {d.rolling_avg}h</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white p-8 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
          No study session data available yet. Complete a Pomodoro session in the Focus tab to generate statistical reports.
        </div>
      )}

      {/* System Notifications List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Bell className="w-4 h-4 text-indigo-600" />
          <span>System Alerts & Notifications</span>
        </h3>

        <div className="space-y-2.5">
          {notifications.map((notif) => (
            <div 
              key={notif.id}
              className={`p-3.5 rounded-2xl border text-xs flex items-start justify-between gap-3 ${
                notif.is_read ? 'bg-slate-50/60 border-slate-100' : 'bg-indigo-50/50 border-indigo-200'
              }`}
            >
              <div>
                <div className="font-bold text-slate-900">{notif.title}</div>
                <div className="text-slate-600 text-[11px] mt-0.5">{notif.message}</div>
                <span className="text-[9px] text-slate-400 mt-1 block">
                  {new Date(notif.created_at).toLocaleString()}
                </span>
              </div>
              {!notif.is_read && (
                <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1" />
              )}
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="text-center py-6 text-xs text-slate-400">No notifications.</div>
          )}
        </div>
      </div>
    </div>
  );
}
