import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { UserProfile, ApiKey } from '../types';
import { api } from '../services/api';
import { User, Key, Shield, Copy, Trash2, Plus, Check } from 'lucide-react';

export const SettingsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'KEYS'>('PROFILE');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const user = api.getCurrentUser();
    setProfile(user);
    if (user) setEditForm(user);
    const keys = await api.getApiKeys();
    setApiKeys(keys);
  };

  const handleUpdateProfile = async () => {
    setIsLoading(true);
    try {
      const updated = await api.updateProfile(editForm);
      setProfile(updated);
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateKey = async () => {
    setIsLoading(true);
    try {
      await api.createApiKey(`Key ${apiKeys.length + 1}`);
      const keys = await api.getApiKeys();
      setApiKeys(keys);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (!confirm('Are you sure you want to revoke this key? Integration using this key will stop working.')) return;
    try {
      await api.revokeApiKey(id);
      const keys = await api.getApiKeys();
      setApiKeys(keys);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
      </div>

      <div className="bg-surface border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('PROFILE')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'PROFILE' 
                ? 'bg-slate-50 text-primary border-b-2 border-primary' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <User size={18} />
            Profile
          </button>
          <button
            onClick={() => setActiveTab('KEYS')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'KEYS' 
                ? 'bg-slate-50 text-primary border-b-2 border-primary' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Key size={18} />
            API Keys
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'PROFILE' && profile && (
            <div className="space-y-6">
              <div className="flex items-center gap-6 pb-6 border-b border-slate-200">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-blue-500/20">
                   {profile.businessName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{profile.businessName}</h3>
                  <p className="text-slate-500">{profile.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-xs rounded border border-emerald-200">Verified Merchant</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Full Name</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={isEditing ? editForm.fullName : profile.fullName}
                    onChange={e => setEditForm({...editForm, fullName: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 disabled:opacity-50 disabled:bg-white disabled:border-transparent focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Business Name</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={isEditing ? editForm.businessName : profile.businessName}
                    onChange={e => setEditForm({...editForm, businessName: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 disabled:opacity-50 disabled:bg-white disabled:border-transparent focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Website</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={isEditing ? editForm.website : profile.website}
                    onChange={e => setEditForm({...editForm, website: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 disabled:opacity-50 disabled:bg-white disabled:border-transparent focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-slate-500">Phone</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={isEditing ? editForm.phone || '' : profile.phone || ''}
                    onChange={e => setEditForm({...editForm, phone: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 disabled:opacity-50 disabled:bg-white disabled:border-transparent focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                    placeholder="+123..."
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                {isEditing ? (
                  <div className="flex gap-3">
                    <Button variant="ghost" onClick={() => setIsEditing(false)} className="text-slate-600">Cancel</Button>
                    <Button onClick={handleUpdateProfile} isLoading={isLoading}>Save Changes</Button>
                  </div>
                ) : (
                  <Button variant="secondary" onClick={() => setIsEditing(true)}>Edit Profile</Button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'KEYS' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-medium text-slate-900">API Credentials</h3>
                  <p className="text-sm text-slate-500">Manage keys for accessing Tinko API</p>
                </div>
                <Button onClick={handleCreateKey} isLoading={isLoading} className="flex items-center gap-2">
                  <Plus size={16} /> Create Key
                </Button>
              </div>

              <div className="space-y-4">
                {apiKeys.map((key) => (
                  <div key={key.id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-white border border-slate-200 rounded text-slate-400">
                        <Shield size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-slate-900">{key.keyName}</h4>
                          <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded border border-emerald-200">Active</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-mono">{key.maskedKey}</p>
                        <p className="text-xs text-slate-400 mt-1">Created: {new Date(key.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" className="!p-2 text-slate-400 hover:text-slate-900" title="Copy Key">
                        <Copy size={18} />
                      </Button>
                      <Button variant="ghost" className="!p-2 text-red-400 hover:text-red-600 hover:bg-red-50" title="Revoke Key" onClick={() => handleRevokeKey(key.id)}>
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </div>
                ))}
                
                {apiKeys.length === 0 && (
                   <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                     No API keys found. Create one to get started.
                   </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};