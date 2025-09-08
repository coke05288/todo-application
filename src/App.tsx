import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TodoProvider } from './contexts/TodoContext';
import { AuthProvider } from './contexts/AuthContext';
import AppHeader from './components/AppHeader';
import MainPage from './pages/MainPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import PrivateRoute from './components/PrivateRoute';
import styles from './styles/layouts/App.module.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className={styles.container}>
          <AppHeader />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/" element={
              <PrivateRoute>
                <TodoProvider>
                  <MainPage />
                </TodoProvider>
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
