import { Navigate } from 'react-router-dom'
import { lazy } from 'react'

// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const PatientsPage = lazy(() => import('./pages/PatientsPage'))
const PatientDetailPage = lazy(() => import('./pages/PatientDetailPage'))
const ExercisesPage = lazy(() => import('./pages/ExercisesPage'))
const QuestionsPage = lazy(() => import('./pages/QuestionsPage'))
const AssessmentPage = lazy(() => import('./pages/AssessmentPage'))
const PlanCreatePage = lazy(() => import('./pages/PlanCreatePage'))
const PlanDetailPage = lazy(() => import('./pages/PlanDetailPage'))
const PublicPlanView = lazy(() => import('./pages/PublicPlanView'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AppointmentsPage = lazy(() => import('./pages/AppointmentsPage'))
const SetupPage = lazy(() => import('./pages/SetupPage'))

// Import components
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'

export const router = [
  {
    path: '/setup',
    element: <SetupPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
  },
  {
    path: '/auth',
    element: <PublicRoute><AuthPage /></PublicRoute>,
  },
  {
    path: '/patients',
    element: <ProtectedRoute><PatientsPage /></ProtectedRoute>,
  },
  {
    path: '/patients/new',
    element: <Navigate to="/patients" replace />,
  },
  {
    path: '/patients/:id',
    element: <ProtectedRoute><PatientDetailPage /></ProtectedRoute>,
  },
  {
    path: '/assessment/:patientId',
    element: <ProtectedRoute><AssessmentPage /></ProtectedRoute>,
  },
  {
    path: '/patients/:patientId/new-plan',
    element: <ProtectedRoute><PlanCreatePage /></ProtectedRoute>,
  },
  {
    path: '/exercises',
    element: <ProtectedRoute><ExercisesPage /></ProtectedRoute>,
  },
  {
    path: '/questions',
    element: <ProtectedRoute><QuestionsPage /></ProtectedRoute>,
  },
  {
    path: '/plans/:shareToken',
    element: <ProtectedRoute><PlanDetailPage /></ProtectedRoute>,
  },
  {
    path: '/view/:shareToken',
    element: <PublicPlanView />,
  },
  {
    path: '/profile',
    element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
  },
  {
    path: '/appointments',
    element: <ProtectedRoute><AppointmentsPage /></ProtectedRoute>,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]
