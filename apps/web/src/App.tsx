import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { MarketplacePage } from './pages/MarketplacePage';
import { CropMarketPage } from './pages/CropMarketPage';
import { CropListingDetailPage } from './pages/CropListingDetailPage';
import { NewCropListingPage } from './pages/NewCropListingPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ExpertsPage } from './pages/ExpertsPage';
import { CropDoctorPage } from './pages/CropDoctorPage';
import { WeatherPlanningPage } from './pages/WeatherPlanningPage';
import { SchemesPage } from './pages/SchemesPage';
import { ProfilePage } from './pages/ProfilePage';
import { SellerDashboard } from './pages/SellerDashboard';
import { ExpertDashboard } from './pages/ExpertDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-canvas text-slate-900 font-sans selection:bg-forest-100 selection:text-forest-900">
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Routes>
              {/* Public & General Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Farmer & Core Workflows */}
              <Route path="/dashboard" element={<FarmerDashboard />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/crop-market" element={<CropMarketPage />} />
              <Route path="/crop-market/new" element={<NewCropListingPage />} />
              <Route path="/crop-market/:id" element={<CropListingDetailPage />} />
              <Route path="/equipment" element={<EquipmentPage />} />
              <Route path="/equipment/my-bookings" element={<MyBookingsPage />} />
              <Route path="/experts" element={<ExpertsPage />} />
              <Route path="/crop-doctor" element={<CropDoctorPage />} />
              <Route path="/weather-planning" element={<WeatherPlanningPage />} />
              <Route path="/schemes" element={<SchemesPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Role-Specific Dashboards */}
              <Route path="/seller-dashboard" element={<SellerDashboard />} />
              <Route path="/expert-dashboard" element={<ExpertDashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
