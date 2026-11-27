import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { AuthProvider } from './contexts/AuthProvider'
import { useAuth } from './contexts/useAuth'
import LoginPage from './features/auth/pages/LoginPage'
import RegisterPage from './features/auth/pages/RegisterPage'
import CategoriesPage from './features/categories/CategoriesPage'
import DashboardPage from './features/dashboard/DashboardPage'
import ExpensesPage from './features/expenses/pages/ExpensesPage'
import './features/auth/pages/auth.css'
import BudgetsPage  from './features/budgets/BudgetsPage'
import LandingPage from './features/landing/LandingPage'

function RequireAuth() {
  const { token, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="auth-page-loading" role="status">Đang kiểm tra phiên đăng nhập...</div>
  }
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

function GuestOnly() {
  const { token, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="auth-page-loading" role="status">Đang kiểm tra phiên đăng nhập...</div>
  }
  if (token) {
    return <Navigate to={location.state?.from?.pathname || '/dashboard'} replace />
  }
  return <Outlet />
}

function AuthenticatedHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const links = [
    { to: '/dashboard', label: 'Tổng quan' },
    { to: '/expenses', label: 'Chi tiêu' },
    { to: '/budgets', label: 'Ngân sách' },
    { to: '/categories', label: 'Danh mục' },
  ]

  return (
    <header className="dashboard-accountbar">
      <Link className="accountbar-brand" to="/dashboard">
        <span className="accountbar-brand-mark" aria-hidden="true">₫</span>
        <span>Sổ Chi Tiêu</span>
      </Link>
      <nav className="dashboard-navigation" aria-label="Điều hướng chính">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={location.pathname === link.to ? 'is-active' : undefined}
            aria-current={location.pathname === link.to ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <span className="accountbar-greeting">Xin chào, {user?.fullName || user?.email}</span>
      <button
        type="button"
        onClick={() => {
          logout()
          navigate('/login', { replace: true })
        }}
      >
        Đăng xuất
      </button>
    </header>
  )
}

function DashboardRoute() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  function handleSessionExpired() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <AuthenticatedHeader />
      <DashboardPage token={token} onLogin={handleSessionExpired} />
    </>
  )
}

function CategoriesRoute() {
  return (
    <>
      <AuthenticatedHeader />
      <CategoriesPage />
    </>
  )
}

function ExpensesRoute() {
  return (
    <>
      <AuthenticatedHeader />
      <ExpensesPage />
    </>
  )
}

function BudgetsRoute() {
  return (
    <>
      <AuthenticatedHeader />
      <BudgetsPage />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route path="/" element={<LandingPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route path="/expenses" element={<ExpensesRoute />} />
            <Route path="/budgets" element={<BudgetsRoute />} />
            <Route path="/categories" element={<CategoriesRoute />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
