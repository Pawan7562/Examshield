import React, { useState } from 'react';
import { CreditCard, Smartphone, Landmark, ShieldCheck, Lock, X, CheckCircle2, Loader2 } from 'lucide-react';

/**
 * Interactive Razorpay Sandbox Test Checkout Modal shown ONLY when real
 * RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET keys have not been configured yet.
 */
export default function RazorpaySandboxModal({
  isOpen,
  order,
  institutionName,
  email,
  onConfirm,
  onCancel,
}) {
  const [method, setMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);

  if (!isOpen || !order) return null;

  const amountInr = Number(order.amountInr || (Number(order.amount || 0) / 100));
  const planName = order.planDetails?.name || String(order.plan || 'Standard').toUpperCase();
  const cycleLabel = order.billingCycle === 'annually' ? 'Annual License' : 'Monthly License';

  const handleAuthorize = async () => {
    setProcessing(true);
    try {
      const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
      await onConfirm({
        razorpayOrderId: order.orderId,
        razorpayPaymentId: `sim_pay_${Date.now()}_${rand}`,
        razorpaySignature: `sandbox_verified_${method}`,
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rzp-sandbox-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(11, 19, 41, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => !processing && onCancel()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          border: '1px solid #e2e8f0',
          color: '#0f172a',
        }}
      >
        {/* Branded Checkout Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0b1329 0%, #1d4ed8 100%)',
            color: '#ffffff',
            padding: '20px 22px',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <ShieldCheck size={17} style={{ color: '#93c5fd' }} />
              <span style={{ fontWeight: 800, fontSize: '0.96rem', letterSpacing: '-0.01em' }}>
                Nexify Examina Checkout
              </span>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  background: 'rgba(245, 158, 11, 0.22)',
                  color: '#fde68a',
                  border: '1px solid rgba(251, 191, 36, 0.4)',
                  padding: '2px 7px',
                  borderRadius: '999px',
                  textTransform: 'uppercase',
                }}
              >
                Sandbox Test
              </span>
            </div>
            <div id="rzp-sandbox-title" style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
              {planName} · {cycleLabel}
            </div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '6px', letterSpacing: '-0.02em' }}>
              &#8377;{amountInr.toLocaleString('en-IN')}
            </div>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={onCancel}
            aria-label="Close test payment modal"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              borderRadius: '8px',
              width: '30px',
              height: '30px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: processing ? 'not-allowed' : 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 22px' }}>
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '10px 13px',
              fontSize: '0.78rem',
              color: '#475569',
              marginBottom: '16px',
            }}
          >
            <div>
              Institution: <strong style={{ color: '#0f172a' }}>{institutionName || 'Institution'}</strong>
            </div>
            {email && <div style={{ marginTop: '2px' }}>Email: {email}</div>}
            <div style={{ marginTop: '2px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: '#64748b' }}>
              Order Ref: {order.orderId}
            </div>
          </div>

          <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748b', marginBottom: '10px' }}>
            Select Test Payment Method
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
            {[
              { id: 'upi', label: 'UPI / QR', icon: Smartphone },
              { id: 'card', label: 'Card', icon: CreditCard },
              { id: 'netbanking', label: 'NetBanking', icon: Landmark },
            ].map((item) => {
              const Icon = item.icon;
              const active = method === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={processing}
                  onClick={() => setMethod(item.id)}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '10px',
                    border: `1.5px solid ${active ? '#1d4ed8' : '#e2e8f0'}`,
                    background: active ? '#eff6ff' : '#ffffff',
                    color: active ? '#1d4ed8' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '10px',
              padding: '9px 12px',
              fontSize: '0.76rem',
              color: '#92400e',
              lineHeight: 1.45,
              marginBottom: '18px',
            }}
          >
            Sandbox Mode is active because live/test Razorpay API keys are not set yet. No real charge occurs.
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleAuthorize}
            style={{
              width: '100%',
              height: '46px',
              borderRadius: '11px',
              border: 'none',
              background: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.92rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: processing ? 'not-allowed' : 'pointer',
              opacity: processing ? 0.75 : 1,
            }}
          >
            {processing ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>Verifying Transaction...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={17} />
                <span>Authorize Test Payment &#8377;{amountInr.toLocaleString('en-IN')}</span>
              </>
            )}
          </button>

          <div
            style={{
              marginTop: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.74rem',
              color: '#64748b',
            }}
          >
            <Lock size={12} />
            <span>Protected by single-use server-signed checkout verification</span>
          </div>
        </div>
      </div>
    </div>
  );
}
