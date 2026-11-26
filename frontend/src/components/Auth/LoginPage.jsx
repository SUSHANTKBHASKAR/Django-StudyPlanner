import React from 'react';
import AuthManager from './AuthManager';

export default function LoginPage({ onLoginSuccess }) {
  return <AuthManager initialMode="login" onAuthSuccess={onLoginSuccess} />;
}