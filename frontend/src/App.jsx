import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import LoginPage from './components/Auth/LoginPage';
import RegisterPage from './components/Auth/RegisterPage';
import ForgotPasswordPage from './components/Auth/ForgotPasswordPage';
import ResetPasswordPage from './components/Auth/ResetPasswordPage';
import DashboardModule from './components/DashboardModule';
import CurriculumModule from './components/CurriculumModule';
import PlannerModule from './components/PlannerModule';
import TasksModule from './components/TasksModule';
import FocusRoomModule from './components/FocusRoomModule';
import AIAdvisorModule from './components/AIAdvisorModule';
import RevisionModule from './components/RevisionModule';
import AnalyticsModule from './components/AnalyticsModule';
import SystemFlowModal from './components/SystemFlowModal';
import Footer from './components/Footer';
import api from './api';
import { useTheme } from './context/ThemeContext';

export default function App() {
  const { isDark } = useTheme();

  // Central Route Inspector: determines page ('landing' | 'login' | 'register' | 'forgot-password' | 'reset-password' | 'app')
  const getRouteInfo = () => {
    if (typeof window === 'undefined') return { page: 'landing', tab: 'dashboard' };
    const pathname = window.location.pathname.replace(/\/$/, '') || '/';
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace('#', '');

    if (pathname === '/login' || params.get('page') === 'login') return { page: 'login', tab: 'dashboard' };
    if (pathname === '/register' || params.get('page') === 'register') return { page: 'register', tab: 'dashboard' };
    if (pathname === '/forgot-password' || params.get('page') === 'forgot-password') return { page: 'forgot-password', tab: 'dashboard' };
    if (pathname === '/reset-password' || pathname.startsWith('/reset-password') || params.get('page') === 'reset-password') {
      return { page: 'reset-password', tab: 'dashboard' };
    }

    if (pathname === '/app' || pathname.startsWith('/app') || params.get('app') === 'true' || (params.get('tab') && params.get('tab') !== 'landing')) {
      let tabParam = params.get('tab') || (hash !== 'app' && hash ? hash : null) || 'dashboard';
      // Temporarily postponed: Redirect any direct analytics tab access to dashboard
      if (tabParam === 'analytics') {
        tabParam = 'dashboard';
      }
      return { page: 'app', tab: tabParam };
    }

    return { page: 'landing', tab: 'dashboard' };
  };

  const [routeInfo, setRouteInfo] = useState(getRouteInfo);
  const [activeTab, setActiveTab] = useState(routeInfo.tab);
  const [showFlowModal, setShowFlowModal] = useState(false);
  const [selectedFocusSession, setSelectedFocusSession] = useState(null);

  // Core Data State
  const [user, setUser] = useState(null);
  const [streak, setStreak] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [timetableData, setTimetableData] = useState(null);
  const [tasksData, setTasksData] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGlobalData();
  }, []);

  useEffect(() => {
    function handleLocationChange() {
      const current = getRouteInfo();
      setRouteInfo(current);
      if (current.page === 'app') {
        setActiveTab(current.tab || 'dashboard');
      }
    }

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  async function fetchGlobalData() {
    try {
      const resAuth = await api.get('/auth/me/');
      if (resAuth.data.authenticated && resAuth.data.user) {
        setUser(resAuth.data.user);
        setStreak(resAuth.data.streak);

        // Fetch application data only when authenticated
        const [resDash, resSubj, resTime, resTasks, resNotifs] = await Promise.all([
          api.get('/analytics/dashboard/'),
          api.get('/curriculum/subjects/'),
          api.get('/planner/timetable/'),
          api.get('/tasks/'),
          api.get('/analytics/notifications/')
        ]);

        setDashboardData(resDash.data);
        setSubjects(resSubj.data);
        setTimetableData(resTime.data);
        setTasksData(resTasks.data);
        setUnreadCount(resNotifs.data.unread_count || 0);
      } else {
        setUser(null);
      }
    } catch (err) {
      // Unauthenticated or network error
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(tabId) {
    setActiveTab(tabId);
    if (typeof window !== 'undefined') {
      const newUrl = tabId === 'dashboard' ? '/app' : `/app?tab=${tabId}`;
      window.history.pushState({ tab: tabId }, '', newUrl);
    }
  }

  function handleLaunchFocus(session) {
    setSelectedFocusSession(session);
    handleTabChange('focus');
  }

  // 1. LOGIN PAGE (/login)
  if (routeInfo.page === 'login') {
    if (!loading && user) {
      if (typeof window !== 'undefined') {
        const nextUrl = new URLSearchParams(window.location.search).get('next') || '/app';
        window.location.href = nextUrl;
      }
      return null;
    }
    return (
      <LoginPage 
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          const nextUrl = new URLSearchParams(window.location.search).get('next') || '/app';
          window.location.href = nextUrl;
        }} 
      />
    );
  }

  // 2. REGISTRATION PAGE (/register)
  if (routeInfo.page === 'register') {
    if (!loading && user) {
      if (typeof window !== 'undefined') {
        window.location.href = '/app';
      }
      return null;
    }
    return (
      <RegisterPage 
        onRegisterSuccess={(registeredUser) => {
          setUser(registeredUser);
          window.location.href = '/app';
        }} 
      />
    );
  }

  // 3. FORGOT PASSWORD PAGE (/forgot-password)
  if (routeInfo.page === 'forgot-password') {
    return <ForgotPasswordPage />;
  }

  // 4. RESET PASSWORD PAGE (/reset-password)
  if (routeInfo.page === 'reset-password') {
    return <ResetPasswordPage />;
  }

  // 5. PUBLIC LANDING PAGE (Root '/' or unauthenticated entrance)
  if (routeInfo.page === 'landing') {
    return (
      <LandingPage 
        user={user} 
        streak={streak} 
        onLaunchApp={() => {
          if (typeof window !== 'undefined') {
            window.location.href = user ? '/app' : '/login';
          }
        }} 
        onNavigate={(targetTab) => {
          if (typeof window !== 'undefined') {
            window.location.href = user 
              ? (targetTab === 'dashboard' ? '/app' : `/app?tab=${targetTab}`)
              : `/login?next=${encodeURIComponent('/app?tab=' + targetTab)}`;
          }
        }} 
      />
    );
  }

  // 6. ROUTE PROTECTION: Unauthenticated access to /app redirects to /login/?next=/app
  if (!loading && !user) {
    if (typeof window !== 'undefined') {
      const nextTarget = window.location.pathname + window.location.search;
      window.location.href = '/login?next=' + encodeURIComponent(nextTarget || '/app');
    }
    return null;
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${
      activeTab === 'advisor' 
        ? isDark
          ? 'h-screen max-h-screen overflow-hidden bg-[#171717] text-[#ececec]'
          : 'h-screen max-h-screen overflow-hidden bg-slate-100 text-slate-800'
        : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100'
    }`}>
      {/* Navbar (Only Authenticated App Modules) */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        user={user}
        streak={streak}
        unreadCount={unreadCount}
        onOpenFlow={() => setShowFlowModal(true)}
      />

      {/* Interactive System Flowchart Modal */}
      <SystemFlowModal 
        isOpen={showFlowModal} 
        onClose={() => setShowFlowModal(false)} 
        onNavigate={handleTabChange}
      />

      {/* Main Module View */}
      <main className={`flex-1 w-full mx-auto ${
        activeTab === 'advisor' 
          ? 'max-w-full w-full px-0 py-0 h-[calc(100vh-64px)] max-h-[calc(100vh-64px)] min-h-0 overflow-hidden flex flex-col' 
          : 'max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8'
      }`}>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Loading AI Study Planner Engine...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardModule 
                dashboardData={dashboardData} 
                onNavigate={setActiveTab} 
                onLaunchFocus={handleLaunchFocus} 
                onRefresh={fetchGlobalData}
              />
            )}

            {activeTab === 'curriculum' && (
              <CurriculumModule 
                subjects={subjects} 
                onRefresh={fetchGlobalData} 
                onLaunchFocus={handleLaunchFocus}
              />
            )}

            {activeTab === 'planner' && (
              <PlannerModule 
                timetableData={timetableData} 
                subjects={subjects}
                onRefresh={fetchGlobalData} 
                onLaunchFocus={handleLaunchFocus}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksModule 
                tasksData={tasksData} 
                subjects={subjects} 
                onRefresh={fetchGlobalData}
                onLaunchFocus={handleLaunchFocus}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'focus' && (
              <FocusRoomModule 
                subjects={subjects} 
                selectedSession={selectedFocusSession} 
                onRefresh={fetchGlobalData}
              />
            )}

            {activeTab === 'advisor' && (
              <AIAdvisorModule />
            )}

            {activeTab === 'quizzes' && (
              <RevisionModule onRefresh={fetchGlobalData} />
            )}

            {/* Temporarily postponed: Analytics Module (disabled from active views, easy to restore) */}
            {/* activeTab === 'analytics' && (
              <AnalyticsModule />
            ) */}
          </>
        )}
      </main>

      {/* Footer (hidden on Advisor full-viewport chat experience) */}
      {activeTab !== 'advisor' && (
        <Footer 
          onNavigate={setActiveTab} 
          onOpenFlow={() => setShowFlowModal(true)} 
          user={user} 
          streak={streak} 
        />
      )}
    </div>
  );
}
