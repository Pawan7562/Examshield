// frontend/src/utils/razorpay.js
const RAZORPAY_CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let razorpayLoadPromise = null;

/**
 * Dynamically load Razorpay Checkout script once on demand
 * so public marketing pages retain optimal PageSpeed/LCP.
 */
export const loadRazorpayScript = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window object unavailable.'));
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayLoadPromise) {
    return razorpayLoadPromise;
  }

  razorpayLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => {
        razorpayLoadPromise = null;
        reject(new Error('Failed to load Razorpay Checkout SDK. Please check network/ad-blocker settings.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayLoadPromise = null;
      reject(new Error('Unable to load Razorpay payment gateway. Please disable script blockers and retry.'));
    };
    document.body.appendChild(script);
  });

  return razorpayLoadPromise;
};

/**
 * Opens Razorpay Standard Checkout popup and resolves with signature verification payload.
 */
export const openRazorpayCheckout = async ({
  keyId,
  amount,
  currency = 'INR',
  orderId,
  name = 'Nexify Examina',
  description = 'Institutional SaaS Subscription',
  prefill = {},
  notes = {},
  theme = { color: '#1d4ed8' },
}) => {
  await loadRazorpayScript();

  if (!window.Razorpay) {
    throw new Error('Razorpay SDK failed to initialize.');
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const rzp = new window.Razorpay({
      key: keyId,
      amount,
      currency,
      order_id: orderId,
      name,
      description,
      prefill,
      notes,
      theme,
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            const err = new Error('Payment checkout was cancelled.');
            err.cancelled = true;
            reject(err);
          }
        },
      },
      handler: (response) => {
        if (!settled) {
          settled = true;
          resolve({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
        }
      },
    });

    if (typeof rzp.on === 'function') {
      rzp.on('payment.failed', (failureRes) => {
        if (!settled) {
          settled = true;
          const desc =
            failureRes?.error?.description ||
            failureRes?.error?.reason ||
            'Payment failed or was declined. Please try again.';
          reject(new Error(desc));
        }
      });
    }

    rzp.open();
  });
};
