import React from 'react';

// Strip control chars and cap string length
export function sanitizeText(value, maxLen = 200) {
  if (value == null) return '';
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, maxLen);
}

// Strict finite number parser with min/max clamping
export function clampNumber(value, min, max, fallback = min) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

// Validate QR / external URL payloads (blocks javascript:, data:, vbscript:)
export function validateSafePayload(raw) {
  const cleaned = sanitizeText(raw, 500).trim();
  if (!cleaned) return { valid: false, reason: 'Payload cannot be empty.' };

  // Check if it looks like a URI scheme
  const schemeMatch = cleaned.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (schemeMatch) {
    const protocol = schemeMatch[1].toLowerCase();
    const allowed = ['http', 'https', 'mailto', 'tel'];
    if (!allowed.includes(protocol)) {
      return { valid: false, reason: `Unsafe protocol "${protocol}:" blocked.` };
    }
  }
  return { valid: true, value: cleaned };
}

// Safe localStorage helpers (protects against quota errors & corrupted JSON)
export function loadSafeStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return fallback;
    }
    // Strip dangerous prototype keys
    delete parsed.__proto__;
    delete parsed.constructor;
    delete parsed.prototype;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveSafeStorage(key, data) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearSafeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

// React Error Boundary so one studio crash never breaks KitFlowz
export class StudioErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-3">
          <h3 className="text-base font-bold text-rose-900">
            {this.props.title || 'Studio Encountered an Error'}
          </h3>
          <p className="text-xs text-rose-700 max-w-md mx-auto">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg"
          >
            Reset Studio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
