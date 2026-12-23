import React, { useMemo, useState } from "react";
import { PieChart } from "react-minimal-pie-chart";

const PALETTE = [
  "#4f46e5", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#06b6d4",
  "#f97316", "#84cc16", "#ec4899", "#14b8a6", "#a855f7", "#eab308",
  "#3b82f6", "#22c55e", "#e11d48", "#64748b",
];

function Legend({ data }) {
  return (
    <div className="pie-legend">
      {data.map((entry, index) => (
        <div key={index} className="pie-legend__item">
          <span
            className="pie-legend__swatch"
            style={{ backgroundColor: entry.color }}
          />
          <span>{entry.title}</span>
        </div>
      ))}
    </div>
  );
}

function MyPieChart({ data = [], cb, maxPercentage = 2 }) {
  const pieData = useMemo(() => {
    const total = data.reduce((acc, cur) => acc + cur.value, 0);
    const threshold = (maxPercentage / 100) * total;
    let otherValue = 0;

    const entries = data
      .map((entry) => ({
        title: entry.name,
        value: entry.value,
        total,
      }))
      .sort((a, b) => b.value - a.value)
      .filter((entry) => {
        if (entry.value < threshold) {
          otherValue += entry.value;
          return false;
        }
        return true;
      });

    if (otherValue > 0) {
      entries.push({
        title: "other",
        value: otherValue,
        total,
      });
    }

    return entries.map((entry, index) => ({
      ...entry,
      color: PALETTE[index % PALETTE.length],
    }));
  }, [data, maxPercentage]);

  const total = pieData.length ? pieData[0].total : 0;

  const [selected, setSelected] = useState(null);

  const handleClick = (event, dataIndex) => {
    if (dataIndex === selected) {
      setSelected(-1);
      cb('ALL');
    } else {
      setSelected(dataIndex);
      cb(pieData[dataIndex].title);
    }
  };

  return (
    <div className="pie-card">
      <div className="pie-card__chart">
        <PieChart
          className="pie-chart"
          data={pieData}
          label={({ dataEntry }) => (dataEntry.value * 100 / total).toFixed(2)}
          labelStyle={{
            fontSize: "6px",
            fontFamily: "sans-serif",
            fill: "#111827",
          }}
          labelPosition={120}
          radius={36}
          viewBoxSize={[120, 120]}
          center={[60, 60]}
          startAngle={-90}
          onClick={handleClick}
          segmentsShift={(index) => (index === selected ? 6 : 0)}
        />
      </div>
      <div className="pie-card__legend">
        <Legend data={pieData} />
      </div>
    </div>
  );
}

export default React.memo(MyPieChart);
