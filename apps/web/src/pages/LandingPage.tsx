import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '@kisan-setu/shared';
import {
  Sprout,
  ShoppingBag,
  TrendingUp,
  Tractor,
  UserCheck,
  Stethoscope,
  CloudSun,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  Users,
  Award
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user, t, isLoading } = useAuth();
  const roleHome: Record<UserRole, string> = {
    farmer: '/dashboard',
    buyer: '/crop-market',
    seller: '/seller-dashboard',
    expert: '/expert-dashboard',
    admin: '/admin-dashboard'
  };

  if (isLoading) return null;
  if (user && user.activeRole !== 'farmer') {
    return <Navigate to={roleHome[user.activeRole]} replace />;
  }

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="home-hero relative overflow-hidden bg-gradient-to-b from-forest-50 via-white to-surface-muted pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-forest-100/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-forest-100 text-forest-900 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-forest-700" />
              <span>India's Unified Agri-Intelligence & Mandi Network</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-forest-900 leading-[1.15]">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/crop-doctor" className="btn-primary px-6 py-3 text-sm font-semibold shadow-md">
                <Stethoscope className="w-5 h-5 text-accent" />
                {t.hero.ctaScanCrop}
              </Link>
              <Link to="/crop-market" className="btn-secondary px-6 py-3 text-sm font-semibold">
                <TrendingUp className="w-5 h-5 text-forest-800" />
                {t.hero.ctaSellCrops}
              </Link>
              <Link to="/marketplace" className="btn-outline px-5 py-3 text-sm font-semibold">
                <ShoppingBag className="w-5 h-5 text-gray-600" />
                {t.hero.ctaExploreMarket}
              </Link>
            </div>

            {/* Quick Proof Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-gray-200/80">
              <div>
                <p className="text-2xl font-bold text-forest-800">1.2L+</p>
                <p className="text-xs text-gray-500 font-medium">Registered Farmers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-forest-800">₹18+ Cr</p>
                <p className="text-xs text-gray-500 font-medium">Harvest Lots Traded</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-forest-800">450+</p>
                <p className="text-xs text-gray-500 font-medium">Agronomists & Vets</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-forest-800">96.4%</p>
                <p className="text-xs text-gray-500 font-medium">AI Screening Accuracy</p>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 space-y-6 relative z-10">
              <div className="flex justify-between items-center pb-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-forest-100 flex items-center justify-center text-forest-800 font-bold">
                    🌾
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900">Today's Mandi Highlight</h3>
                    <p className="text-xs text-gray-500">APMC Dharwad & Hubli Benchmark</p>
                  </div>
                </div>
                <span className="badge-accent">Live Trading</span>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-forest-50/70 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <p className="font-semibold text-forest-900">Sona Masoori Paddy (Grade A)</p>
                    <p className="text-gray-500">120 Quintals available • Ramesh Patel</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-forest-800 text-sm">₹2,850/Qtl</p>
                    <p className="text-[10px] text-emerald-600 font-semibold">2 Active Bids</p>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <p className="font-semibold text-gray-800">Mahindra 575 DI (45HP)</p>
                    <p className="text-gray-500">Tractor + Rotavator with driver</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 text-sm">₹850/hr</p>
                    <p className="text-[10px] text-forest-700 font-medium">Available Today</p>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/60 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <p className="font-semibold text-blue-900">Dr. R. K. Patil (UAS Dharwad)</p>
                    <p className="text-blue-700">Senior Plant Pathology Specialist</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">Free Consult</span>
                  </div>
                </div>
              </div>

              <Link
                to={user ? "/dashboard" : "/register"}
                className="w-full btn-primary py-3 text-sm font-semibold text-center"
              >
                {user ? "Open Farmer Dashboard" : "Join KrushiSetu Free"}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {/* Decorative background blur */}
            <div className="absolute -top-6 -right-6 w-64 h-64 bg-accent/20 rounded-full blur-3xl -z-0"></div>
          </div>
        </div>
      </section>

      {/* 6 Core Pillars Services Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900">
            Everything an Indian Farmer Needs, in One Place
          </h2>
          <p className="text-sm text-gray-600">
            From soil testing and seed sowing to pest diagnosis, tractor hire, and transparent harvest sale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="card border-forest-100 space-y-3 hover:border-forest-700">
            <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-forest-900">AI Crop Doctor</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Snap or upload a photo of affected crop leaves. Our AI disease screening classifies blights, rusts, and spots with immediate organic and safe chemical recommendations.
            </p>
            <Link to="/crop-doctor" className="inline-flex items-center text-xs font-semibold text-forest-800 hover:text-accent gap-1 pt-1">
              Screen Your Crop Now <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2 */}
          <div className="card border-forest-100 space-y-3 hover:border-forest-700">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-forest-900">Crop Marketplace (Mandi)</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Eliminate exploitative middlemen. Publish your harvest lot with variety and expected price. Receive direct binding price bids from verified mills and traders.
            </p>
            <Link to="/crop-market" className="inline-flex items-center text-xs font-semibold text-forest-800 hover:text-accent gap-1 pt-1">
              Browse Crop Listings <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3 */}
          <div className="card border-forest-100 space-y-3 hover:border-forest-700">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <Tractor className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-forest-900">Farm Machinery Rental</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Hire nearby tractors, rotavators, harvesters, and DGCA drone sprayers at transparent hourly or per-acre rates with verified local operators.
            </p>
            <Link to="/equipment" className="inline-flex items-center text-xs font-semibold text-forest-800 hover:text-accent gap-1 pt-1">
              Find Equipment Nearby <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 4 */}
          <div className="card border-forest-100 space-y-3 hover:border-forest-700">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-forest-900">Agri & Vet Doctors</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Book consultations with credentialed university agronomists, soil testing scientists, and livestock veterinary surgeons for field visit or phone advice.
            </p>
            <Link to="/experts" className="inline-flex items-center text-xs font-semibold text-forest-800 hover:text-accent gap-1 pt-1">
              Consult a Specialist <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 5 */}
          <div className="card border-forest-100 space-y-3 hover:border-forest-700">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-forest-900">Certified Farm Supplies</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Order government-certified seeds, bio-fertilizers, neem extract formulations, knapsack sprayers, and drip irrigation accessories with cash on delivery.
            </p>
            <Link to="/marketplace" className="inline-flex items-center text-xs font-semibold text-forest-800 hover:text-accent gap-1 pt-1">
              Shop Farm Inputs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 6 */}
          <div className="card border-forest-100 space-y-3 hover:border-forest-700">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-800 flex items-center justify-center">
              <CloudSun className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-forest-900">Agro-Weather & Calendar</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Micro-climate temperature, humidity, wind velocity, and spray-safety warnings. Plan fertilizer and pesticide application windows with zero wastage.
            </p>
            <Link to="/weather-planning" className="inline-flex items-center text-xs font-semibold text-forest-800 hover:text-accent gap-1 pt-1">
              View Today's Weather <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Step-by-Step */}
      <section className="bg-forest-50/50 py-12 px-4 sm:px-6 lg:px-8 border-y border-forest-100">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="badge-forest">Simple 4-Step Process</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900">
              How KrushiSetu Works for Every Farmer
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-forest-800 text-white font-bold flex items-center justify-center text-sm mb-4">
                1
              </div>
              <h4 className="font-bold text-sm text-gray-900 mb-1">Free Registration</h4>
              <p className="text-xs text-gray-600">Register with your mobile phone, choose English, ಕನ್ನಡ, हिन्दी, or मराठी, and tell us your district and primary crops.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-forest-800 text-white font-bold flex items-center justify-center text-sm mb-4">
                2
              </div>
              <h4 className="font-bold text-sm text-gray-900 mb-1">Instant Crop Diagnosis</h4>
              <p className="text-xs text-gray-600">Upload any yellowing or spotted leaf for AI pathology screening and organic remedy advice within 3 seconds.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-forest-800 text-white font-bold flex items-center justify-center text-sm mb-4">
                3
              </div>
              <h4 className="font-bold text-sm text-gray-900 mb-1">Book Machinery or Supplies</h4>
              <p className="text-xs text-gray-600">Rent a tractor or harvester for field work, or order certified bio-fertilizers delivered straight to your village.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs relative">
              <div className="w-8 h-8 rounded-full bg-forest-800 text-white font-bold flex items-center justify-center text-sm mb-4">
                4
              </div>
              <h4 className="font-bold text-sm text-gray-900 mb-1">Direct Mandi Trading</h4>
              <p className="text-xs text-gray-600">Post your harvested lot. Review wholesale buyer price offers and accept the highest bid with fair weighment.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest-800 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden">
          <div className="space-y-3 max-w-2xl relative z-10">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to take your farm yields to the next level?
            </h3>
            <p className="text-xs sm:text-sm text-forest-100 leading-relaxed">
              Join over 1,20,000 farmers across Karnataka and India. Get free access to AI disease detection, fair crop trading, and government scheme guidance.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 relative z-10 w-full md:w-auto">
            <Link to="/register" className="btn-secondary bg-white text-forest-900 hover:bg-forest-50 px-6 py-3 text-sm font-bold text-center">
              Register Free Now
            </Link>
            <Link to="/login" className="btn-outline border-white/60 text-white hover:bg-white/10 px-6 py-3 text-sm font-semibold text-center">
              Login to Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
