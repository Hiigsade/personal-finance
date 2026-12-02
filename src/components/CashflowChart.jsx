import { useState } from 'react';
import { formatCurrency } from '../data/mockData';

export default function CashflowChart({ data }) {
  const [range, setRange] = useState('6M');
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const visibleData = range === '6M' ? data.slice(-6) : data;
  const maxValue = Math.max(
    ...visibleData.flatMap((d) => [d.income, d.expenses]),
    1000
  );
  const yCeiling = Math.ceil(maxValue / 2000) * 2000;

  const width = 680;
  const height = 240;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const groupWidth = plotW / visibleData.length;
  const barWidth = Math.min(20, Math.max(10, groupWidth * 0.26));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Cashflow Overview</h2>
          <p className="card-subtitle">Monthly income vs. expenses</p>
        </div>
        <div className="segmented" role="group" aria-label="Timeframe">
          <button
            type="button"
            className={range === '6M' ? 'active' : ''}
            onClick={() => setRange('6M')}
          >
            6M
          </button>
          <button
            type="button"
            className={range === '12M' ? 'active' : ''}
            onClick={() => setRange('12M')}
          >
            12M
          </button>
        </div>
      </div>

      <div className="chart-legend">
        <span>
          <span className="legend-dot" style={{ background: 'var(--accent)' }} />
          Income
        </span>
        <span>
          <span className="legend-dot" style={{ background: '#94a3b8' }} />
          Expenses
        </span>
        {hoveredIndex !== null && visibleData[hoveredIndex] && (
          <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text-primary)' }}>
            {visibleData[hoveredIndex].month}: +{formatCurrency(visibleData[hoveredIndex].income)} / -{formatCurrency(visibleData[hoveredIndex].expenses)}
          </span>
        )}
      </div>

      <div className="chart-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Monthly income and expenses bar chart"
        >
          {yTicks.map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const labelVal = Math.round((yCeiling * ratio) / 1000);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-color)"
                  strokeDasharray={ratio === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--text-muted)"
                >
                  ${labelVal}k
                </text>
              </g>
            );
          })}

          {visibleData.map((item, idx) => {
            const centerX = padLeft + groupWidth * idx + groupWidth / 2;
            const incH = (item.income / yCeiling) * plotH;
            const expH = (item.expenses / yCeiling) * plotH;
            const isHovered = hoveredIndex === idx;

            return (
              <g
                key={item.month}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={centerX - groupWidth / 2}
                  y={padTop}
                  width={groupWidth}
                  height={plotH}
                  fill={isHovered ? 'var(--accent-soft)' : 'transparent'}
                  rx="6"
                />
                <rect
                  x={centerX - barWidth - 2}
                  y={padTop + plotH - incH}
                  width={barWidth}
                  height={Math.max(incH, 2)}
                  rx="4"
                  fill="var(--accent)"
                  opacity={hoveredIndex === null || isHovered ? 1 : 0.65}
                />
                <rect
                  x={centerX + 2}
                  y={padTop + plotH - expH}
                  width={barWidth}
                  height={Math.max(expH, 2)}
                  rx="4"
                  fill="#94a3b8"
                  opacity={hoveredIndex === null || isHovered ? 0.85 : 0.45}
                />
                <text
                  x={centerX}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isHovered ? '700' : '500'}
                  fill={isHovered ? 'var(--text-primary)' : 'var(--text-muted)'}
                >
                  {item.month}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
