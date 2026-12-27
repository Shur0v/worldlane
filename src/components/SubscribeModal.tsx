'use client';

import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubscribeModal({ isOpen, onClose }: SubscribeModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'print' | 'patron'>('free');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (selectedPlan !== 'free') { setError('Paid plans are not available. Choose the free newsletter subscription.'); return; }
    setIsSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
      <div className="bg-[var(--surface)] text-neutral-900 dark:text-neutral-100 w-full max-w-2xl border border-neutral-300 dark:border-neutral-700 shadow-2xl relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer z-10"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8">{error && <p role="alert">{error}</p>}
          {isSuccess ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold">Welcome to WORLDLANE</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                Thanks, {name || 'reader'}. You previewed the newsletter signup for <strong className="text-neutral-900 dark:text-neutral-100">{email}</strong>.
              </p>
              <button
                onClick={handleClose}
                className="mt-6 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[color:var(--on-accent)] text-xs font-semibold tracking-[0.16em] uppercase px-8 py-3 transition-colors cursor-pointer"
              >
                Continue Reading
              </button>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="text-center max-w-lg mx-auto mb-6">
                <span className="text-[10px] uppercase font-sans tracking-[0.25em] text-[color:var(--accent)] font-semibold block mb-1">
                  Support Independent Fashion Journalism
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
                  Join the WORLDLANE Circle
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-2 leading-relaxed">
                  Experience inspiring stories, timeless style, and fresh South Asian perspectives in print and digital.
                </p>
              </div>

              {/* Tiers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {/* Free Tier */}
                <div
                  onClick={() => setSelectedPlan('free')}
                  className={`p-4 border cursor-pointer transition-all ${
                    selectedPlan === 'free'
                      ? 'border-[var(--accent)] bg-[var(--surface)] shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-[11px] font-sans uppercase tracking-widest text-neutral-500 font-semibold">
                    Digital
                  </div>
                  <div className="font-serif text-xl font-bold mt-1">Free</div>
                  <p className="text-[11px] text-neutral-500 mt-2">
                    Unlimited digital reading, weekly newsletter, and runway archives.
                  </p>
                </div>

                {/* Print + Digital Tier */}
                <div
                  onClick={() => setSelectedPlan('print')}
                  className={`p-4 border cursor-pointer transition-all relative ${
                    selectedPlan === 'print'
                      ? 'border-[var(--accent)] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--accent)]'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'
                  }`}
                >
                  <span className="absolute -top-2.5 right-3 bg-[var(--accent)] text-[color:var(--on-accent)] text-[9px] uppercase tracking-wider font-semibold px-2 py-0.5">
                    Popular
                  </span>
                  <div className="text-[11px] font-sans uppercase tracking-widest text-neutral-500 font-semibold">
                    Print + Digital
                  </div>
                  <div className="font-serif text-xl font-bold mt-1">$45 / yr</div>
                  <p className="text-[11px] text-neutral-500 mt-2">
                    4 collectible print issues delivered to your door + digital editions.
                  </p>
                </div>

                {/* Patron Tier */}
                <div
                  onClick={() => setSelectedPlan('patron')}
                  className={`p-4 border cursor-pointer transition-all ${
                    selectedPlan === 'patron'
                      ? 'border-[var(--accent)] bg-[var(--surface)] shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300'
                  }`}
                >
                  <div className="text-[11px] font-sans uppercase tracking-widest text-neutral-500 font-semibold">
                    Patron
                  </div>
                  <div className="font-serif text-xl font-bold mt-1">$120 / yr</div>
                  <p className="text-[11px] text-neutral-500 mt-2">
                    Limited edition signed prints, gala invites, and donor masthead credit.
                  </p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ayesha Rahman"
                      className="w-full bg-[var(--surface)] border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 focus:outline-hidden focus:border-neutral-900 dark:focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[var(--surface)] border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 focus:outline-hidden focus:border-neutral-900 dark:focus:border-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[color:var(--on-accent)] text-xs font-semibold tracking-[0.16em] uppercase py-3 transition-colors cursor-pointer mt-4"
                >
                  {selectedPlan === 'free' ? 'Activate Free Membership' : 'Proceed to Checkout'}
                </button>

                <p className="text-[11px] text-center text-neutral-400 mt-2">
                  Cancel anytime. Printed in Bangladesh on eco-certified FSC paper.
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
