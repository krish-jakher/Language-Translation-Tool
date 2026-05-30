import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Calendar, Shield, Star, Clock } from 'lucide-react';
import GlassCard from '../UI/GlassCard';

interface ProfileSectionProps {
  totalTranslations: number;
  totalFavorites: number;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  totalTranslations,
  totalFavorites,
}) => {
  const { user, isDemoMode } = useAuth();

  if (!user) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch w-full">
      {/* Profile Card */}
      <GlassCard className="p-6 col-span-1 lg:col-span-2 flex flex-col sm:flex-row items-center gap-6 justify-between">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile'}
              className="h-20 w-20 rounded-2xl object-cover ring-4 ring-brand-500/25"
            />
          ) : (
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-fuchsia-600 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-brand-500/25 shadow-lg select-none">
              {(user.displayName || 'U')[0]}
            </div>
          )}

          <div className="text-center sm:text-left flex flex-col gap-1.5">
            <h2 className="text-2xl font-bold tracking-tight">
              {user.displayName || 'Demo User'}
            </h2>
            <div className="flex items-center gap-1.5 text-sm text-slate-400 justify-center sm:justify-start">
              <Mail className="h-4 w-4 text-brand-400" />
              <span>{user.email}</span>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 mt-2 justify-center sm:justify-start">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-brand-500/10 border border-brand-500/20 text-brand-400">
                <Shield className="h-3 w-3" />
                SaaS Member
              </span>
              {isDemoMode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400">
                  Demo Workspace
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Date Display */}
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-white/5 bg-slate-500/5 select-none text-slate-400">
          <Calendar className="h-4.5 w-4.5 text-brand-400" />
          <span className="text-xs font-semibold">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
      </GlassCard>

      {/* Mini Stats Card */}
      <GlassCard className="p-6 flex flex-row items-center gap-4 justify-between min-h-[112px]">
        {/* Total Stat Box */}
        <div className="flex flex-col gap-1 items-start">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-wide uppercase">Translations</span>
          </div>
          <span className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-brand-400 to-fuchsia-400 bg-clip-text text-transparent dark:text-transparent text-slate-800">
            {totalTranslations}
          </span>
        </div>

        <div className="h-10 w-[1px] bg-slate-200 dark:bg-white/10" />

        {/* Favorites Stat Box */}
        <div className="flex flex-col gap-1 items-start">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Star className="h-4 w-4" />
            <span className="text-xs font-semibold tracking-wide uppercase">Favorites</span>
          </div>
          <span className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent dark:text-transparent text-slate-800">
            {totalFavorites}
          </span>
        </div>
      </GlassCard>
    </div>
  );
};
export default ProfileSection;
