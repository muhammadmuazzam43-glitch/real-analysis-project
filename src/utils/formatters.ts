export type CurrencyCode = 'PKR' | 'USD' | 'EUR' | 'GBP' | 'AED';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  defaultScaleFactor: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  PKR: {
    code: 'PKR',
    symbol: 'PKR',
    name: 'Pakistani Rupee',
    locale: 'en-PK',
    defaultScaleFactor: 1,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    locale: 'en-US',
    defaultScaleFactor: 1,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    locale: 'en-IE',
    defaultScaleFactor: 1,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    locale: 'en-GB',
    defaultScaleFactor: 1,
  },
  AED: {
    code: 'AED',
    symbol: 'AED',
    name: 'UAE Dirham',
    locale: 'en-AE',
    defaultScaleFactor: 1,
  },
};

export function formatCurrency(amount: number, currency: CurrencyCode, decimals = 0): string {
  if (!Number.isFinite(amount)) return `${CURRENCIES[currency].symbol} 0`;
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const cfg = CURRENCIES[currency];
  if (cfg.code === 'PKR' || cfg.code === 'AED') {
    return `${sign}${cfg.symbol} ${formatted}`;
  }
  return `${sign}${cfg.symbol}${formatted}`;
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode): string {
  if (!Number.isFinite(amount)) return `${CURRENCIES[currency].symbol} 0`;
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const prefix = CURRENCIES[currency].code === 'PKR' || CURRENCIES[currency].code === 'AED'
    ? `${CURRENCIES[currency].symbol} `
    : CURRENCIES[currency].symbol;

  if (abs >= 1_000_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${prefix}${(abs / 1_000).toFixed(1)}K`;
  }
  return `${sign}${prefix}${abs.toFixed(0)}`;
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0.00%';
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
