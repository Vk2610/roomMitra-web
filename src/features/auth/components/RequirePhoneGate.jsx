import { ArrowLeft, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as authApi from '../api/authApi';
import { isValidIndianPhone, sanitizeIndianPhone } from '../../../lib/validation';

export function RequirePhoneGate({ listingLabel = 'listing' }) {
  const { updateLocalUser, navigateBack, showToast } = useAppState();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleaned = sanitizeIndianPhone(phone);
    if (!isValidIndianPhone(cleaned)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setSaving(true);
    try {
      const updated = await authApi.updateProfile({ phone: cleaned });
      updateLocalUser(updated);
      showToast('Mobile number saved! You can now post your listing.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save mobile number.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="workspace">
      <div className="market-width max-w-md mx-auto py-10 space-y-6">
        <button type="button" onClick={navigateBack} className="market-link">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="rounded-xl border border-[#e3e6e5] bg-white p-6 space-y-5">
          <div className="space-y-1.5">
            <h1 className="text-[22px] font-bold text-[#1c2423] tracking-tight">
              Add your mobile number
            </h1>
            <p className="text-[14px] text-[#525c59] leading-relaxed">
              Before posting a {listingLabel}, add a valid 10-digit Indian mobile number so
              interested seekers can reach you.
            </p>
          </div>
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[14px] font-semibold text-[#1c2423] mb-1.5">
                Mobile Number (+91) *
              </label>
              <div className="h-12 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
                <Phone size={17} className="text-[#606866] shrink-0" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9822011223"
                  className="flex-1 bg-transparent text-[15px] font-medium text-[#1c2423] placeholder-gray-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full h-12 rounded-lg bg-brand text-white text-[15px] font-semibold hover:bg-brand-hover active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
