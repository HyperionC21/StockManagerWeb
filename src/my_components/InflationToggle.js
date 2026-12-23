import React from 'react';

const InflationToggle = ({ value, cb }) => {
  return (
    <div className="toggle-btn-group">
      <button
        className={`period-btn${!value ? ' period-btn--active' : ''}`}
        onClick={() => cb(false)}
      >
        Off
      </button>
      <button
        className={`period-btn${value ? ' period-btn--active' : ''}`}
        onClick={() => cb(true)}
      >
        On
      </button>
    </div>
  );
};

export default React.memo(InflationToggle);
