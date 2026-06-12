import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import api from '../lib/api';

const ConfirmEmail: React.FC = () => {
  const { token } = useParams({ from: '/confirm/$token' });
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const hasConfirmed = React.useRef(false);

  useEffect(() => {
    if (hasConfirmed.current) return;
    hasConfirmed.current = true;

    const confirm = async () => {
      try {
        const response = await api.get(`/auth/confirm/${token}`);
        setStatus('success');
        setMessage(response.data.message);
        setTimeout(() => {
          navigate({ to: '/login' });
        }, 3000);
      } catch (err: any) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Confirmation failed');
      }
    };
    confirm();
  }, [token, navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center font-body px-4">
      <div className="w-full max-w-md bg-surface-deep p-10 rounded-xl border border-border shadow-2xl text-center">
        {status === 'loading' && <p className="text-text-primary">Confirming your email...</p>}
        {status === 'success' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-accent-live">Success!</h1>
            <p className="text-text-primary">{message}</p>
            <p className="text-text-muted text-sm">Redirecting to login page...</p>
          </div>
        )}
        {status === 'error' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-accent-danger">Error</h1>
            <p className="text-text-primary">{message}</p>
            <button 
              onClick={() => navigate({ to: '/register' })}
              className="mt-4 px-6 py-2 bg-accent-orange text-white rounded-sm hover:brightness-110"
            >
              Back to Register
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfirmEmail;
