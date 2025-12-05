import React, { useState } from 'react';
import { Button } from './Button';
import { Mail, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';
import { api, USE_MOCK_API } from '../services/api';

interface AuthScreenProps {
  onLoginSuccess: (email: string, isNewUser: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [step, setStep] = useState<'EMAIL' | 'OTP'>('EMAIL');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    setError('');
    try {
      await api.sendOtp(email);
      setStep('OTP');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setIsLoading(true);
    setError('');
    try {
      const response = await api.verifyOtp(email, otp);
      onLoginSuccess(response.email, response.new_user);
    } catch (err: any) {
      setError(err.message || 'Invalid OTP code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
             <span className="text-2xl font-bold text-white">T</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Tinko</h1>
          <p className="text-slate-500">Payment Recovery Platform</p>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-xl shadow-slate-200/50 relative">
          {step === 'EMAIL' ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Work Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
                    placeholder="name@company.com"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-12 text-lg" isLoading={isLoading}>
                Continue with Email
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 animate-fade-in">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-3">
                  <CheckCircle2 size={24} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Check your inbox</h3>
                <p className="text-sm text-slate-500 mt-1">We sent a 6-digit code to {email}</p>
                {USE_MOCK_API && (
                    <p className="text-xs text-slate-400 mt-2 bg-slate-100 py-1 px-2 rounded-full inline-block">
                        Mock Mode: Use code <span className="font-bold text-slate-600">123456</span>
                    </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Enter OTP Code</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all tracking-widest font-mono text-lg text-center placeholder:text-slate-400"
                    placeholder="000000"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-lg" isLoading={isLoading} disabled={otp.length !== 6}>
                Verify & Login
              </Button>
              
              <button 
                type="button" 
                onClick={() => setStep('EMAIL')}
                className="w-full text-center text-sm text-slate-500 hover:text-slate-900 transition-colors"
              >
                Change email address
              </button>
            </form>
          )}

          {error && (
            <div className="absolute -bottom-12 left-0 right-0 text-center">
              <span className="text-red-600 text-sm bg-red-50 px-3 py-1 rounded-full border border-red-200">
                {error}
              </span>
            </div>
          )}
        </div>
        
        <p className="text-center text-slate-400 text-sm mt-16">
          &copy; 2024 Tinko Inc. All rights reserved.
        </p>
      </div>
    </div>
  );
};