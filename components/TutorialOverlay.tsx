import React, { useState } from 'react';
import { Button } from './Button';
import { CreditCard, BarChart2, Zap, X } from 'lucide-react';

interface TutorialOverlayProps {
  onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Track Failed Payments",
      description: "Monitor all failed transactions in one place. Filter by status, date, or customer to find exactly what you need.",
      icon: <CreditCard size={48} className="text-primary" />
    },
    {
      title: "Intelligent Recovery",
      description: "Generate AI-powered recovery links and send them directly to customers via Email or SMS with a single click.",
      icon: <Zap size={48} className="text-yellow-500" />
    },
    {
      title: "Deep Analytics",
      description: "Visualize your recovery performance, understand failure reasons, and optimize your revenue recovery strategy.",
      icon: <BarChart2 size={48} className="text-emerald-500" />
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-8 relative shadow-2xl">
        <button 
          onClick={onComplete}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 transition-colors"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-20 h-20 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center mb-2">
            {steps[step].icon}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-slate-900">{steps[step].title}</h3>
            <p className="text-slate-500 leading-relaxed">
              {steps[step].description}
            </p>
          </div>

          <div className="flex gap-2 mb-4">
            {steps.map((_, i) => (
              <div 
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-primary' : 'bg-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="w-full pt-4">
            <Button onClick={handleNext} className="w-full h-12 text-lg">
              {step === steps.length - 1 ? 'Get Started' : 'Next'}
            </Button>
            {step < steps.length - 1 && (
               <button 
                 onClick={onComplete}
                 className="mt-4 text-sm text-slate-500 hover:text-slate-700 transition-colors"
               >
                 Skip Tutorial
               </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};