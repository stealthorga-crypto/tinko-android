import React, { useState, useEffect } from 'react';
import { Transaction } from '../types';
import { generateRecoveryMessage, analyzeFailure } from '../services/geminiService';
import { api } from '../services/api';
import { Button } from './Button';
import { X, Sparkles, Send, Copy, AlertCircle, Link as LinkIcon, Check } from 'lucide-react';

interface RecoveryModalProps {
  transaction: Transaction;
  businessName: string;
  onClose: () => void;
  onSend: () => void;
}

export const RecoveryModal: React.FC<RecoveryModalProps> = ({ 
  transaction, 
  businessName, 
  onClose, 
  onSend 
}) => {
  const [message, setMessage] = useState<string>('');
  const [analysis, setAnalysis] = useState<string>('');
  const [generatedLink, setGeneratedLink] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const init = async () => {
      setIsAnalyzing(true);
      const result = await analyzeFailure(transaction.failureReason);
      setAnalysis(result);
      setIsAnalyzing(false);
      
      // Auto-generate link
      const link = await api.createRecoveryLink(transaction.transactionRef);
      setGeneratedLink(link);
    };
    init();
  }, [transaction.failureReason, transaction.transactionRef]);

  const handleGenerateAI = async () => {
    setIsLoading(true);
    const generated = await generateRecoveryMessage(transaction, businessName);
    // Insert the generated link into the placeholder if it exists
    const finalMessage = generated.replace('[LINK]', generatedLink);
    setMessage(finalMessage);
    setIsLoading(false);
  };

  const handleSend = async () => {
    setIsSending(true);
    // Simulate sending via API
    await new Promise(r => setTimeout(r, 1000));
    setIsSending(false);
    onSend();
  };

  const copyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-xl font-semibold text-slate-900">Recover Payment</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Transaction Info */}
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div>
              <p className="text-sm text-slate-500">Amount Due</p>
              <p className="text-2xl font-bold text-slate-900">{transaction.currency} {transaction.amount.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Customer</p>
              <p className="text-slate-900 font-medium">{transaction.customerName}</p>
            </div>
          </div>

          {/* Analysis */}
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-sm font-semibold text-blue-800 mb-1">Failure Analysis</p>
                {isAnalyzing ? (
                  <p className="text-sm text-blue-600 animate-pulse">Analyzing failure pattern...</p>
                ) : (
                  <p className="text-sm text-blue-700 leading-relaxed">{analysis}</p>
                )}
              </div>
            </div>
          </div>
          
          {/* Recovery Link */}
          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 block">Recovery Link</label>
            <div className="flex gap-2">
              <div className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-600 truncate font-mono">
                 {generatedLink || "Generating..."}
              </div>
              <Button variant="ghost" onClick={copyLink} disabled={!generatedLink} className="!px-3 border-slate-200 text-slate-500">
                {copied ? <Check size={18} /> : <Copy size={18} />}
              </Button>
            </div>
          </div>

          {/* Message Generation */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700">Email Message</label>
              <button 
                onClick={handleGenerateAI}
                disabled={isLoading || !generatedLink}
                className="flex items-center gap-2 text-xs text-primary hover:text-blue-700 transition-colors disabled:opacity-50"
              >
                <Sparkles size={14} />
                {message ? 'Regenerate with AI' : 'Draft with AI'}
              </button>
            </div>
            
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Click 'Draft with AI' to generate a personalized recovery message..."
              className="w-full h-32 bg-slate-50 border border-slate-300 rounded-lg p-3 text-sm text-slate-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 bg-slate-50 flex gap-3 justify-end sticky bottom-0 z-10">
          <Button variant="ghost" onClick={onClose} className="text-slate-600">Cancel</Button>
          <Button variant="primary" onClick={handleSend} disabled={!message || isSending} isLoading={isSending} className="flex items-center gap-2">
            <Send size={16} />
            Send Recovery Link
          </Button>
        </div>
      </div>
    </div>
  );
};