import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AnalystDashboard from "./pages/AnalystDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import AuditLogs from "./pages/AuditLogs";
import { AuthProvider } from "./context/AuthContext";
import { Navigate } from 'react-router-dom';

function App() {

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route
            path="/analyst"
            element={
              <ProtectedRoute allowedRole="ANALYST">
                <AnalystDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/analyst/logs"
            element={
              <ProtectedRoute allowedRole="ANALYST">
                <AuditLogs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRole="CUSTOMER">
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
