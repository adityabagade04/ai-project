import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Sidebar from './components/layout/Sidebar';
import MobileNav from './components/layout/MobileNav';
import LoginModal from './components/auth/LoginModal';
import TriagePage from './pages/TriagePage';
import RoutinePage from './pages/RoutinePage';
import ReportsPage from './pages/ReportsPage';
import './index.css';

function AppShell() {
  const [showLogin, setShowLogin] = useState(false);
  return (
    <div className="flex w-screen h-screen overflow-hidden bg-[var(--bg)]">
      <Sidebar onLoginClick={() => setShowLogin(true)} />
      <div className="flex-1 flex flex-col min-w-0 h-screen bg-[var(--bg)]">
        <Routes>
          <Route path="/" element={<TriagePage onLoginClick={() => setShowLogin(true)} />} />
          <Route path="/routine" element={<RoutinePage onLoginClick={() => setShowLogin(true)} />} />
          <Route path="/reports" element={<ReportsPage onLoginClick={() => setShowLogin(true)} />} />
        </Routes>
      </div>
      <MobileNav onLoginClick={() => setShowLogin(true)} />
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
