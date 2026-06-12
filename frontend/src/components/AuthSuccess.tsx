import React from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Activity } from 'lucide-react';

const AuthSuccess: React.FC = () => {
  const navigate = useNavigate();
  const search: any = useSearch({ from: '/auth-success' });

  React.useEffect(() => {
    if (search.token) {
      localStorage.setItem('token', search.token);
      // Simulate profile fetch or just redirect
      setTimeout(() => {
        navigate({ to: '/dashboard' });
      }, 1500);
    }
  }, [search.token, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center font-body gap-6">
      <div className="w-16 h-16 bg-accent-teal/10 rounded-full flex items-center justify-center border border-accent-teal/20">
        <Activity size={32} className="text-accent-teal animate-pulse" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="font-heading text-2xl font-bold text-text-primary uppercase tracking-wider">Authenticating</h2>
        <p className="text-text-muted font-caption text-xs uppercase tracking-[0.3em]">Connecting to your secure workspace</p>
      </div>
    </div>
  );
};

export default AuthSuccess;
