import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import api from '../lib/api';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [error, setError] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  const onSubmit = async (data: any) => {
    try {
      const response = await api.post('/auth/login', data);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
      navigate({ to: '/dashboard' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const handleSocialLogin = (provider: string) => {
    window.location.href = `http://localhost:5000/api/auth/${provider}`;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center font-body px-4">
      <div className="w-full max-w-md bg-surface-deep p-10 rounded-xl border border-border shadow-2xl">
        <div className="flex flex-col items-center gap-2 mb-10 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-text-primary">Welcome Back</h1>
          <p className="text-text-muted text-sm max-w-[280px]">Log in to your workspace to manage your events and intelligence.</p>
        </div>

        {error && (
          <div className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger text-sm p-4 rounded-sm mb-6 flex items-center gap-3">
            <div className="w-1.5 h-1.5 bg-accent-danger rounded-full" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-caption text-text-muted uppercase tracking-wider">Email Address</label>
            <input
              {...register('email', { required: 'Email is required' })}
              type="email"
              className="w-full bg-background border border-border rounded-sm px-4 py-3 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5"
              placeholder="name@company.com"
            />
            {errors.email && <p className="text-accent-danger text-xs mt-1">{errors.email.message as string}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-caption text-text-muted uppercase tracking-wider">Password</label>
              <a href="#" className="text-xs text-accent-teal hover:text-text-primary transition-colors">Forgot password?</a>
            </div>
            <div className="relative">
              <input
                {...register('password', { required: 'Password is required' })}
                type={showPassword ? 'text' : 'password'}
                className="w-full bg-background border border-border rounded-sm px-4 py-3 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5 pr-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && <p className="text-accent-danger text-xs mt-1">{errors.password.message as string}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-accent-orange text-text-primary font-heading font-bold py-4 rounded-sm shadow-lg hover:brightness-110 active:scale-[0.98] transition-all mt-2"
          >
            Sign In
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/50"></div>
          </div>
          <div className="relative flex justify-center text-[10px] font-caption font-bold tracking-widest uppercase">
            <span className="bg-surface-deep px-3 text-text-muted">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleSocialLogin('google')}
            className="flex items-center justify-center gap-2 border border-border rounded-sm py-3 hover:bg-white/5 transition-all active:scale-[0.98]"
          >
            <span className="text-xs font-caption font-bold tracking-wider uppercase">Google</span>
          </button>
          <button
            onClick={() => handleSocialLogin('outlook')}
            className="flex items-center justify-center gap-2 border border-border rounded-sm py-3 hover:bg-white/5 transition-all active:scale-[0.98]"
          >
            <span className="text-xs font-caption font-bold tracking-wider uppercase">Outlook</span>
          </button>
        </div>

        <p className="text-center text-sm text-text-muted mt-10">
          New to FlashForm?{' '}
          <button onClick={() => navigate({ to: '/register' })} className="text-accent-teal hover:text-text-primary font-bold transition-colors">
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
