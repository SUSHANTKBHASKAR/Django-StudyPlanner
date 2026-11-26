import React from 'react';
import AuthManager from './AuthManager';

export default function RegisterPage({ onRegisterSuccess }) {
  return <AuthManager initialMode="register" onAuthSuccess={onRegisterSuccess} />;
}
