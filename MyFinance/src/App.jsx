import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import CategoriesPage from './pages/CategoriesPage';
import FamilyPage from './pages/FamilyPage';
import BudgetsPage from './pages/BudgetsPage';
import ProfilePage from './pages/ProfilePage';
import IncomesPage from './pages/IncomesPage';
import ExpensesPage from './pages/ExpensesPage';
import ReportPage from './pages/ReportPage';
import UsersPage from './pages/UsersPage';
import EditUserPage from './pages/EditUserPage';
import './App.css';

// Защищенный роут
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>Загрузка...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />
                 <Route
                   path="/family"
                   element={
                     <ProtectedRoute>
                       <FamilyPage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/budgets"
                   element={
                     <ProtectedRoute>
                       <BudgetsPage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/profile"
                   element={
                     <ProtectedRoute>
                       <ProfilePage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/incomes"
                   element={
                     <ProtectedRoute>
                       <IncomesPage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/expenses"
                   element={
                     <ProtectedRoute>
                       <ExpensesPage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/report"
                   element={
                     <ProtectedRoute>
                       <ReportPage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/users"
                   element={
                     <ProtectedRoute>
                       <UsersPage />
                     </ProtectedRoute>
                   }
                 />
                 <Route
                   path="/users/:id/edit"
                   element={
                     <ProtectedRoute>
                       <EditUserPage />
                     </ProtectedRoute>
                   }
                 />
               </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
