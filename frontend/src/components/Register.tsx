import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check } from 'lucide-react';
import api from '../lib/api';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  userName: z.string().min(1, 'Username is required'),
});

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
  });
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');
  const [resendStatus, setResendStatus] = React.useState('');
  const [isResending, setIsResending] = React.useState(false);
  
  const password = watch('password') || '';
  const email = watch('email') || '';

  const passwordRules = [
    { label: 'At least 8 characters', check: password.length >= 8 },
    { label: 'An uppercase letter', check: /[A-Z]/.test(password) },
    { label: 'A lowercase letter', check: /[a-z]/.test(password) },
    { label: 'A number', check: /[0-9]/.test(password) },
    { label: 'A special character', check: /[^A-Za-z0-9]/.test(password) },
  ];

  const onSubmit = async (data: any) => {
    try {
      const response = await api.post('/auth/register', data);
      setSuccess(response.data.message || 'Registration successful! Please check your email.');
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
      setSuccess('');
    }
  };

  const onResend = async () => {
    setIsResending(true);
    try {
      const response = await api.post('/auth/resend-confirmation', { email });
      setResendStatus(response.data.message);
    } catch (err: any) {
      setResendStatus(err.response?.data?.message || 'Resend failed');
    } finally {
      setIsResending(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    window.location.href = `http://localhost:5000/api/auth/${provider}`;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center font-body px-4 py-12">
      <div className="w-full max-w-md bg-surface-deep p-10 rounded-xl border border-border shadow-2xl">
        <div className="flex flex-col items-center gap-2 mb-10 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-text-primary">Create Account</h1>
          <p className="text-text-muted text-sm max-w-[280px]">Join FlashForm to start building smarter, AI-powered interactive forms.</p>
        </div>

        {error && (
          <div className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger text-sm p-4 rounded-sm mb-6 flex items-center gap-3">
            <div className="w-1.5 h-1.5 bg-accent-danger rounded-full" />
            {error}
          </div>
        )}

        {success && (
          <div className="bg-accent-live/10 border border-accent-live/20 text-accent-live text-sm p-5 rounded-sm mb-6 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p className="font-bold text-lg">Almost there!</p>
              <p className="opacity-90">{success}</p>
            </div>
            
            <div className="pt-2 border-t border-accent-live/20">
              <p className="text-xs text-text-muted mb-3 italic">Didn't receive the email? Check your spam folder or try resending.</p>
              <button
                onClick={onResend}
                disabled={isResending}
                className="w-full bg-accent-teal/20 text-accent-teal font-heading font-bold py-3 rounded-sm hover:bg-accent-teal/30 transition-all disabled:opacity-50"
              >
                {isResending ? 'Sending...' : 'Resend Confirmation Email'}
              </button>
              {resendStatus && <p className="text-[10px] mt-2 text-center font-caption">{resendStatus}</p>}
            </div>
          </div>
        )}

        {!success && (
          <>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-caption text-text-muted uppercase tracking-wider">Username</label>
                <input
                  {...register('userName')}
                  className="w-full bg-background border border-border rounded-sm px-4 py-3 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5"
                  placeholder="johndoe"
                />
                {errors.userName && <p className="text-accent-danger text-xs mt-1">{errors.userName.message as string}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-caption text-text-muted uppercase tracking-wider">Email Address</label>
                <input
                  {...register('email')}
                  type="email"
                  className="w-full bg-background border border-border rounded-sm px-4 py-3 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5"
                  placeholder="name@company.com"
                />
                {errors.email && <p className="text-accent-danger text-xs mt-1">{errors.email.message as string}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-caption text-text-muted uppercase tracking-wider">Password</label>
                <input
                  {...register('password')}
                  type="password"
                  className="w-full bg-background border border-border rounded-sm px-4 py-3 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5"
                  placeholder="••••••••"
                />
                
                {/* Dynamic Password Checklist */}
                {password.length > 0 && !passwordRules.every(r => r.check) && (
                  <ul className="space-y-1.5 pt-2">
                    {passwordRules.map((rule, idx) => (
                      <li key={idx} className={`flex items-center gap-2 text-[10px] font-caption transition-all duration-300 ${rule.check ? 'text-accent-live opacity-0 h-0 overflow-hidden' : 'text-text-muted'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${rule.check ? 'bg-accent-live' : 'bg-text-muted'}`} />
                        {rule.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-accent-orange text-text-primary font-heading font-bold py-4 rounded-sm shadow-lg hover:brightness-110 active:scale-[0.98] transition-all mt-2"
              >
                Create Account
              </button>
            </form>

            {/* ... Social login section ... */}
          </>
        )}
      </div>
    </div>
  );
};
export default Register;
