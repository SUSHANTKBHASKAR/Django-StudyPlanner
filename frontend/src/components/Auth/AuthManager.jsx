import React, { useState, useEffect } from 'react';
import AuthLayout from './AuthLayout';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function AuthManager({ initialMode = 'login', onAuthSuccess }) {
  const [activeMode, setActiveMode] = useState(initialMode);

  // Keep in sync if initialMode prop changes
  useEffect(() => {
    if (initialMode && initialMode !== activeMode) {
      setActiveMode(initialMode);
    }
  }, [initialMode]);

  // Instant, buttery-smooth transition to Sign In
  function handleSwitchToLogin(e) {
    if (e && e.preventDefault) e.preventDefault();
    setActiveMode('login');
    if (typeof window !== 'undefined') {
      const nextParam = new URLSearchParams(window.location.search).get('next');
      const target = nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : '/login';
      window.history.pushState(null, '', target);
    }
  }

  // Instant, buttery-smooth transition to Sign Up
  function handleSwitchToRegister(e) {
    if (e && e.preventDefault) e.preventDefault();
    setActiveMode('register');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/register');
    }
  }

  // Handle successful login or registration
  function handleSuccess(user) {
    if (onAuthSuccess) {
      onAuthSuccess(user);
    } else {
      const nextUrl = new URLSearchParams(window.location.search).get('next') || '/app';
      window.location.href = nextUrl;
    }
  }

  return (
    <AuthLayout activePage={activeMode}>
      <div key={activeMode} className="w-full animate-smooth-fade">
        {activeMode === 'login' ? (
          <LoginForm 
            onLoginSuccess={handleSuccess}
            onSwitchToRegister={handleSwitchToRegister}
          />
        ) : (
          <RegisterForm 
            onRegisterSuccess={handleSuccess}
            onSwitchToLogin={handleSwitchToLogin}
          />
        )}
      </div>
    </AuthLayout>
  );
}
