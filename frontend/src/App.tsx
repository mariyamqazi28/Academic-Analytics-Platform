import { lazy, Suspense, ReactNode } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import WindowsLoader from './components/WindowsLoader';

const Home = lazy(() => import('./components/pages/Home'));
const SyllabusPage = lazy(() => import('./components/pages/SyllabusPage'));
const ServicesPage = lazy(() => import('./components/pages/ServicesPage'));
const ChatPage = lazy(() => import('./components/pages/ChatPage'));
const QuizPage = lazy(() => import('./components/pages/QuizPage'));
const AdminLogin = lazy(() => import('./components/pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./components/pages/AdminDashboard'));
const StudentLogin = lazy(() => import('./components/pages/StudentLogin'));

// Auth Protection: Restricts platform access to registered & signed-in students
function ProtectedRoute({ children }: { children: ReactNode }) {
  const isSessionLoggedIn = sessionStorage.getItem('student_logged_in') === 'true';
  const storedStudent = localStorage.getItem('current_student');
  if (!isSessionLoggedIn || !storedStudent) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

// Admin Protection: Dashboard never opens directly, requires login first with admin / admin123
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
  {
    path: '/login',
    element: <StudentLogin />,
  },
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
  {
    path: '/admin/login',
    element: <AdminLogin />,
  },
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
  return (
    <Suspense fallback={<WindowsLoader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
