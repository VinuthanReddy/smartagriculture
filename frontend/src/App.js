import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './services/AuthContext';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DiseasePage from './pages/DiseasePage';
import WeatherPage from './pages/WeatherPage';
import SoilPage from './pages/SoilPage';
import MarketPage from './pages/MarketPage';
import IrrigationPage from './pages/IrrigationPage';
import ConsultationPage from './pages/ConsultationPage';
import CropPage from './pages/CropPage';
import InventoryPage from './pages/InventoryPage';
import FarmerPage from './pages/FarmerPage';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { farmer, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return farmer ? children : <Navigate to="/login" />;
};

const Layout = ({ children }) => (
  <div className="app-layout">
    <Navbar />
    <div className="content-wrapper">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          <Route path="/crops" element={<PrivateRoute><Layout><CropPage /></Layout></PrivateRoute>} />
          <Route path="/inventory" element={<PrivateRoute><Layout><InventoryPage /></Layout></PrivateRoute>} />
          <Route path="/farmer" element={<PrivateRoute><Layout><FarmerPage /></Layout></PrivateRoute>} />
          <Route path="/diseases" element={<PrivateRoute><Layout><DiseasePage /></Layout></PrivateRoute>} />
          <Route path="/weather" element={<PrivateRoute><Layout><WeatherPage /></Layout></PrivateRoute>} />
          <Route path="/soil" element={<PrivateRoute><Layout><SoilPage /></Layout></PrivateRoute>} />
          <Route path="/market" element={<PrivateRoute><Layout><MarketPage /></Layout></PrivateRoute>} />
          <Route path="/irrigation" element={<PrivateRoute><Layout><IrrigationPage /></Layout></PrivateRoute>} />
          <Route path="/consultations" element={<PrivateRoute><Layout><ConsultationPage /></Layout></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
