import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import GoalForm from './pages/GoalForm';
import ManagerDashboard from './pages/ManagerDashboard';
import GoalApproval from './pages/GoalApproval';
import CheckinPage from './pages/CheckinPage';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          
          <Route element={<ProtectedRoute allowedRoles={['employee', 'manager', 'admin']} />}>
            <Route path="/dashboard" element={<Layout><EmployeeDashboard /></Layout>} />
            <Route path="/goals/new" element={<Layout><GoalForm /></Layout>} />
            <Route path="/goals/edit/:id" element={<Layout><GoalForm /></Layout>} />
            <Route path="/checkin/:sheetId" element={<Layout><CheckinPage /></Layout>} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['manager', 'admin']} />}>
            <Route path="/manager" element={<Layout><ManagerDashboard /></Layout>} />
            <Route path="/manager/sheet/:sheetId" element={<Layout><GoalApproval /></Layout>} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<Layout><AdminDashboard /></Layout>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
