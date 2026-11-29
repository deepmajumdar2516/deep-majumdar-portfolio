import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import App from './App'
import ProtectedRoute from './components/admin/ProtectedRoute'

// Lazy load admin and blog pages for code splitting
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'))
const AdminCertifications = lazy(() => import('./pages/admin/AdminCertifications'))
const AdminExperience = lazy(() => import('./pages/admin/AdminExperience'))
const AdminEducation = lazy(() => import('./pages/admin/AdminEducation'))
const AdminSkills = lazy(() => import('./pages/admin/AdminSkills'))
const AdminAchievements = lazy(() => import('./pages/admin/AdminAchievements'))
const AdminResearch = lazy(() => import('./pages/admin/AdminResearch'))
const AdminBlog = lazy(() => import('./pages/admin/AdminBlog'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const NotFound = lazy(() => import('./pages/NotFound'))

function LoadingFallback() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      color: 'var(--text-muted)',
      fontSize: '0.9rem',
    }}>
      Loading...
    </div>
  )
}

export default function AppRouter() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public portfolio */}
        <Route path="/" element={<App />} />

        {/* Blog post pages */}
        <Route path="/blog/:slug" element={<BlogPost />} />

        {/* Admin login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected admin routes */}
        <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="certifications" element={<AdminCertifications />} />
          <Route path="experience" element={<AdminExperience />} />
          <Route path="education" element={<AdminEducation />} />
          <Route path="skills" element={<AdminSkills />} />
          <Route path="achievements" element={<AdminAchievements />} />
          <Route path="research" element={<AdminResearch />} />
          <Route path="blog" element={<AdminBlog />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
