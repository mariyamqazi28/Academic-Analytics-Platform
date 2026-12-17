import { useState, useEffect, ReactNode } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import WindowsLoader from './components/WindowsLoader';

import Home from './components/pages/Home';
import SyllabusPage from './components/pages/SyllabusPage';
import ServicesPage from './components/pages/ServicesPage';
import ChatPage from './components/pages/ChatPage';
import QuizPage from './components/pages/QuizPage';
import AdminLogin from './components/pages/AdminLogin';
import AdminDashboard from './components/pages/AdminDashboard';
import StudentLogin from './components/pages/StudentLogin';

// Auth Protection: Restricts platform access to registered & signed-in students
function ProtectedRoute({ children }: { children: ReactNode }) {
  const isSessionLoggedIn = sessionStorage.getItem('student_logged_in') === 'true';
  const storedStudent = localStorage.getItem('current_student');
  if (!isSessionLoggedIn || !storedStudent) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

// Admin Protection: Dashboard never opens directly, requires login first
function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const isAdminLoggedIn = sessionStorage.getItem('admin_logged_in') === 'true';
  const adminToken = localStorage.getItem('admin_token');
  if (!isAdminLoggedIn || !adminToken) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

// Define routing paths
const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout>
          <Home />
        </Layout>
      </ProtectedRoute>
    ),
  },
  { path: '/login', element: <StudentLogin /> },
  {
    path: '/syllabus',
    element: (
      <ProtectedRoute>
        <Layout>
          <SyllabusPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/services',
    element: (
      <ProtectedRoute>
        <Layout>
          <ServicesPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/chat',
    element: (
      <ProtectedRoute>
        {/* ChatPage rendered standalone without navbar & top section */}
        <ChatPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/quiz',
    element: (
      <ProtectedRoute>
        <Layout>
          <QuizPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  { path: '/admin/login', element: <AdminLogin /> },
  {
    path: '/admin',
    element: (
      <ProtectedAdminRoute>
        <AdminDashboard />
      </ProtectedAdminRoute>
    ),
  },
]);

export default function App() {
  // Splash shows only once per browser session (first visit in a tab).
  // Refreshing or moving between pages will NOT show it again.
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem('splash_seen') !== 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!showSplash) return;
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem('splash_seen', 'true');
      } catch {
        // ignore storage errors
      }
      setShowSplash(false);
    }, 2500); // splash duration in milliseconds
    return () => clearTimeout(timer);
  }, [showSplash]);

  if (showSplash) {
    return <WindowsLoader />;
  }

  return <RouterProvider router={router} />;
}