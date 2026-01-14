import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { Assets } from './pages/Assets'
import { Locations } from './pages/Locations'
import { Users } from './pages/Users'
import { Areas } from './pages/Areas'
import { ActivityLogs } from './pages/ActivityLogs'
import { Login } from './pages/Login'
import { Toaster } from 'react-hot-toast'

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" />
  }
  return <>{children}</>
}

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/assets" element={<Assets />} />
                    <Route path="/locations" element={<Locations />} />
                    <Route path="/areas" element={<Areas />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/activity-logs" element={<ActivityLogs />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </>
  )
}

export default App
