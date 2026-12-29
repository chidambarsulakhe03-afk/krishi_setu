import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, PhoneCall, ShieldCheck, ExternalLink, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SupportedLanguage, supportedLanguageOptions } from '@kisan-setu/shared';

export const Footer: React.FC = () => {
  const { language, setLanguage, t, user } = useAuth();
  const isFarmerPortal = !user || user.activeRole === 'farmer';
  const resources = isFarmerPortal
    ? [
        { label: 'AI Crop Doctor (ರೋಗ ತಪಾಸಣೆ)', path: '/crop-doctor' },
        { label: 'Crop Market / Direct Mandi', path: '/crop-market' },
        { label: 'Tractor & Drone Rental', path: '/equipment' },
        { label: 'Certified Seeds & Fertilizers', path: '/marketplace' },
        { label: 'Consult Agronomist / Vet', path: '/experts' },
        { label: 'PM-KISAN & Crop Insurance', path: '/schemes' }
      ]
    : user?.activeRole === 'buyer'
      ? [
          { label: 'Browse Crop Market', path: '/crop-market' },
          { label: 'Agricultural Marketplace', path: '/marketplace' },
          { label: 'My Orders', path: '/profile?tab=orders' }
        ]
      : user?.activeRole === 'seller'
        ? [
            { label: 'Seller Dashboard', path: '/seller-dashboard' },
            { label: 'Agricultural Marketplace', path: '/marketplace' },
            { label: 'Orders Received', path: '/seller-dashboard?tab=orders' }
          ]
        : user?.activeRole === 'expert'
          ? [{ label: 'Doctor Dashboard', path: '/expert-dashboard' }]
          : [{ label: 'Admin Dashboard', path: '/admin-dashboard' }];
  const resourceHeading = isFarmerPortal
    ? 'Farmer Services'
    : user?.activeRole === 'buyer'
      ? 'Buyer Services'
      : user?.activeRole === 'seller'
        ? 'Supplier Services'
        : user?.activeRole === 'expert'
          ? 'Expert Services'
          : 'Platform Services';

  return (
    <footer className="bg-forest-900 text-white mt-16 border-t-4 border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className={`grid grid-cols-1 md:grid-cols-2 ${isFarmerPortal ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-8`}>
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center">
                <Sprout className="w-6 h-6 text-accent" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                {language === 'kn' ? 'ಕೃಷಿ ಸೇತು' : language === 'hi' ? 'कृषि सेतु' : language === 'mr' ? 'कृषी सेतू' : 'KrushiSetu'}
              </span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {isFarmerPortal
                ? `${t.tagline}. Connecting Indian farmers directly to verified buyers, agricultural doctors, certified inputs, modern machinery, and AI crop screening.`
                : user?.activeRole === 'buyer'
                  ? 'Find farmgate crop lots, compare mandi prices, and send purchase offers directly to farmers.'
                  : t.tagline}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span>Government Integrated & Farmer Verified</span>
            </div>
          </div>

          {/* Role-specific quick access */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-4">
              {resourceHeading}
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              {resources.map((resource) => (
                <li key={resource.path}>
                  <Link to={resource.path} className="hover:text-accent transition flex items-center gap-1.5">
                    • {resource.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Official Portals */}
          {isFarmerPortal && <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-4">
              Official Portals
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <a href="https://pmkisan.gov.in" target="_blank" rel="noreferrer" className="hover:text-accent transition flex items-center gap-1">
                  PM-KISAN Samman Nidhi <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://pmfby.gov.in" target="_blank" rel="noreferrer" className="hover:text-accent transition flex items-center gap-1">
                  PM Fasal Bima Yojana <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://enam.gov.in" target="_blank" rel="noreferrer" className="hover:text-accent transition flex items-center gap-1">
                  National Agriculture Market (e-NAM) <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://soilhealth.dac.gov.in" target="_blank" rel="noreferrer" className="hover:text-accent transition flex items-center gap-1">
                  Soil Health Card Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://agmarknet.gov.in" target="_blank" rel="noreferrer" className="hover:text-accent transition flex items-center gap-1">
                  Agmarknet Daily Mandi Prices <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>}

          {/* Col 4: Help & Emergency Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3">
              {isFarmerPortal ? 'Kisan Support Desk' : 'Support'}
            </h4>
            {isFarmerPortal ? <div className="bg-forest-800 p-3.5 rounded-xl border border-forest-700">
              <div className="flex items-center gap-2 text-accent font-semibold text-sm">
                <PhoneCall className="w-4 h-4" />
                <span>1800-180-1551</span>
              </div>
              <p className="text-[11px] text-gray-300 mt-1">
                National Kisan Call Centre (Toll-Free, 6:00 AM - 10:00 PM, 22 Languages).
              </p>
            </div> : <p className="text-[11px] text-gray-300">
              {user?.activeRole === 'buyer'
                ? 'For a specific lot, send an offer to contact the farmer directly.'
                : 'Use your role-specific dashboard to manage your KrushiSetu activity.'}
            </p>}
            <select
              aria-label={t.common.language}
              value={language}
              onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
              className="bg-forest-800 text-white text-xs px-2.5 py-1 rounded"
            >
              {supportedLanguageOptions.map((option) => (
                <option key={option.value} value={option.value} className="text-gray-900">{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-forest-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 gap-2">
          <p>© {new Date().getFullYear()} KrushiSetu — Dedicated to Indian Agriculture & Farmer Prosperity.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Indian Farmers
          </p>
        </div>
      </div>
    </footer>
  );
};
