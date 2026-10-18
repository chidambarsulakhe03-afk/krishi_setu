import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, PhoneCall, ShieldCheck, ExternalLink, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const { language, setLanguage, t } = useAuth();

  return (
    <footer className="bg-forest-900 text-white mt-16 border-t-4 border-accent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center">
                <Sprout className="w-6 h-6 text-accent" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                {language === 'kn' ? 'ಕಿಸಾನ್ ಸೇತು' : 'KisanSetu'}
              </span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {t.tagline}. Connecting Indian farmers directly to verified buyers, agricultural doctors, certified inputs, modern machinery, and AI crop screening.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span>Government Integrated & Farmer Verified</span>
            </div>
          </div>

          {/* Col 2: Farmer Quick Access */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-4">
              Farmer Services
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <Link to="/crop-doctor" className="hover:text-accent transition flex items-center gap-1.5">
                  • AI Crop Doctor (ರೋಗ ತಪಾಸಣೆ)
                </Link>
              </li>
              <li>
                <Link to="/crop-market" className="hover:text-accent transition flex items-center gap-1.5">
                  • Crop Market / Direct Mandi
                </Link>
              </li>
              <li>
                <Link to="/equipment" className="hover:text-accent transition flex items-center gap-1.5">
                  • Tractor & Drone Rental
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="hover:text-accent transition flex items-center gap-1.5">
                  • Certified Seeds & Fertilizers
                </Link>
              </li>
              <li>
                <Link to="/experts" className="hover:text-accent transition flex items-center gap-1.5">
                  • Consult Agronomist / Vet
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-accent transition flex items-center gap-1.5">
                  • PM-KISAN & Crop Insurance
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Official Portals */}
          <div>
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
          </div>

          {/* Col 4: Help & Emergency Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-accent mb-3">
              Kisan Support Desk
            </h4>
            <div className="bg-forest-800 p-3.5 rounded-xl border border-forest-700">
              <div className="flex items-center gap-2 text-accent font-semibold text-sm">
                <PhoneCall className="w-4 h-4" />
                <span>1800-180-1551</span>
              </div>
              <p className="text-[11px] text-gray-300 mt-1">
                National Kisan Call Centre (Toll-Free, 6:00 AM - 10:00 PM, 22 Languages).
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setLanguage('en')}
                className={`text-xs px-2.5 py-1 rounded ${language === 'en' ? 'bg-accent text-forest-900 font-bold' : 'bg-forest-800 text-gray-300'}`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('kn')}
                className={`text-xs px-2.5 py-1 rounded ${language === 'kn' ? 'bg-accent text-forest-900 font-bold' : 'bg-forest-800 text-gray-300'}`}
              >
                ಕನ್ನಡ
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-forest-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 gap-2">
          <p>© {new Date().getFullYear()} KisanSetu — Dedicated to Indian Agriculture & Farmer Prosperity.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Indian Farmers
          </p>
        </div>
      </div>
    </footer>
  );
};
