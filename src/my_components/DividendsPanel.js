import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from './constants.tsx';

function DividendsPanel({ selectedPeriod }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const period = selectedPeriod || 'ALL';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({ period });
    fetch(`${API_BASE_URL}/dividends_panel?` + params)
      .then((response) => {
        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (data.error) throw new Error(data.error);
        setRows(Array.isArray(data.rows) ? data.rows : []);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Dividends panel fetch error:', err);
        setError('Failed to load dividend data');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [period]);

  const formatAmount = (value) => {
    const num = Number(value);
    if (value === null || value === undefined || Number.isNaN(num)) return 'N/A';
    return num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatYield = (value) => {
    const num = Number(value);
    if (value === null || value === undefined || Number.isNaN(num)) return 'N/A';
    return `${num.toFixed(2)}%`;
  };

  if (loading) {
    return <p className="analytics-loading">Loading dividends...</p>;
  }

  if (error) {
    return <div className="error-banner">{error}</div>;
  }

  if (rows.length === 0) {
    return <p className="analytics-loading">No dividends recorded.</p>;
  }

  return (
    <div className="dividends-panel">
      <div className="dividends-table">
        <div className="dividends-table__header">
          <span>Ticker</span>
          <span className="dividends-table__num">All-Time Dividends (RON)</span>
          <span className="dividends-table__num">Annualized Yield ({period})</span>
        </div>
        {rows.map((row) => {
          const yieldVal = row.annualized_yield_pct;
          const yieldClass =
            yieldVal === null || yieldVal === undefined
              ? ''
              : yieldVal > 0
                ? ' metrics__value--positive'
                : yieldVal < 0
                  ? ' metrics__value--negative'
                  : '';
          return (
            <div key={row.ticker} className="dividends-table__row">
              <span className="dividends-table__ticker">{row.ticker}</span>
              <span className="dividends-table__num">{formatAmount(row.all_time_dividends)}</span>
              <span className={`dividends-table__num${yieldClass}`}>
                {formatYield(yieldVal)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default React.memo(DividendsPanel);
