import React, { useState } from 'react';
import { motion } from 'framer-motion';

// ============================================================================
// DASHBOARD SCREEN
// ============================================================================

const DashboardScreen = ({ result, darkMode, onBack }) => {
  const [expandedCard, setExpandedCard] = useState(null);

  const getRiskColor = (risk) => {
    if (risk === 'LOW') return darkMode ? '#4ADE80' : '#22C55E';
    if (risk === 'MEDIUM') return darkMode ? '#FBBF24' : '#F59E0B';
    return darkMode ? '#F87171' : '#EF4444';
  };

  return (
    <motion.div
      className="dashboard-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Top Summary Strip */}
      <div className="summary-strip">
        <div className="summary-item">
          <div className="summary-label">Vendor</div>
          <div className="summary-value">{result.vendor_name}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Season</div>
          <div className="summary-value">{result.season}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Quantity</div>
          <div className="summary-value">{result.order_quantity.toLocaleString()}</div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Overall Risk</div>
          <div className="risk-badge" style={{ background: getRiskColor(result.overall_risk) }}>
            {result.overall_risk}
          </div>
        </div>
        <div className="summary-item">
          <div className="summary-label">Confidence</div>
          <div className="confidence-meter">
            <div 
              className="confidence-fill"
              style={{ 
                width: result.predictions.confidence_level === 'HIGH' ? '90%' : 
                       result.predictions.confidence_level === 'MEDIUM' ? '60%' : '30%',
                background: getRiskColor(result.overall_risk)
              }}
            />
          </div>
        </div>
        <button className="back-btn" onClick={onBack}>← New Analysis</button>
      </div>

      {/* Cards Grid */}
      <div className="cards-grid">
        {/* RFT Card */}
        <HealthCard
          title="RFT Forecast"
          value={`${result.predictions.predicted_rft.toFixed(1)}%`}
          subtitle="Right First Time"
          risk={result.predictions.predicted_rft >= 90 ? 'LOW' : result.predictions.predicted_rft >= 80 ? 'MEDIUM' : 'HIGH'}
          explanation={`Based on vendor history and style complexity, predicted ${result.predictions.predicted_rft.toFixed(1)}% first-pass success rate.`}
          darkMode={darkMode}
          expanded={expandedCard === 'rft'}
          onToggle={() => setExpandedCard(expandedCard === 'rft' ? null : 'rft')}
        />

        {/* OQL Card */}
        <HealthCard
          title="OQL Risk"
          value={`${result.predictions.predicted_oql.toFixed(2)}%`}
          subtitle="Outgoing Quality Level"
          risk={result.predictions.predicted_oql < 3 ? 'LOW' : result.predictions.predicted_oql < 5 ? 'MEDIUM' : 'HIGH'}
          explanation={`Expected defect rate of ${result.predictions.predicted_oql.toFixed(2)}% based on style complexity and vendor performance.`}
          darkMode={darkMode}
          expanded={expandedCard === 'oql'}
          onToggle={() => setExpandedCard(expandedCard === 'oql' ? null : 'oql')}
        />

        {/* Delay Card */}
        <HealthCard
          title="Delay Probability"
          value={result.predictions.predicted_delay_days > 0 
            ? `+${result.predictions.predicted_delay_days.toFixed(0)} days`
            : `${result.predictions.predicted_delay_days.toFixed(0)} days`}
          subtitle={result.predictions.predicted_delay_days > 0 ? 'Late Delivery' : 'Early Delivery'}
          risk={result.predictions.predicted_delay_days > 5 ? 'HIGH' : result.predictions.predicted_delay_days > 0 ? 'MEDIUM' : 'LOW'}
          explanation={result.predictions.predicted_delay_days < 0 
            ? `Vendor typically delivers ${Math.abs(result.predictions.predicted_delay_days).toFixed(0)} days early.`
            : `Potential delay of ${result.predictions.predicted_delay_days.toFixed(0)} days predicted.`}
          darkMode={darkMode}
          expanded={expandedCard === 'delay'}
          onToggle={() => setExpandedCard(expandedCard === 'delay' ? null : 'delay')}
        />

        {/* Style Complexity */}
        <HealthCard
          title="Style DNA"
          value={`${result.style_complexity.overall_score.toFixed(0)}/100`}
          subtitle={result.style_complexity.complexity_level}
          risk={result.style_complexity.overall_score < 40 ? 'LOW' : result.style_complexity.overall_score < 65 ? 'MEDIUM' : 'HIGH'}
          explanation={`Style complexity: ${result.style_complexity.complexity_level}. ${result.style_complexity.risk_level}.`}
          darkMode={darkMode}
          expanded={expandedCard === 'complexity'}
          onToggle={() => setExpandedCard(expandedCard === 'complexity' ? null : 'complexity')}
          showChart={true}
          chartValue={result.style_complexity.overall_score}
        />

        {/* Optimal Quantity */}
        <HealthCard
          title="Optimal Quantity"
          value={`${result.optimal_quantity_range.sweet_spot.toLocaleString()}`}
          subtitle={`Range: ${result.optimal_quantity_range.min.toLocaleString()} - ${result.optimal_quantity_range.max.toLocaleString()}`}
          risk={result.order_quantity >= result.optimal_quantity_range.min && 
                result.order_quantity <= result.optimal_quantity_range.max ? 'LOW' : 'MEDIUM'}
          explanation={`Vendor's sweet spot is ${result.optimal_quantity_range.sweet_spot.toLocaleString()} units. Your order of ${result.order_quantity.toLocaleString()} is ${
            result.order_quantity > result.optimal_quantity_range.max ? 'above' : 
            result.order_quantity < result.optimal_quantity_range.min ? 'below' : 'within'
          } optimal range.`}
          darkMode={darkMode}
          expanded={expandedCard === 'quantity'}
          onToggle={() => setExpandedCard(expandedCard === 'quantity' ? null : 'quantity')}
        />

        {/* Allocation Strategy */}
        <HealthCard
          title="Allocation Strategy"
          value={result.allocation_strategy}
          subtitle={result.reasoning[0] || 'Recommended approach'}
          risk={result.allocation_strategy.includes('SPLIT') ? 'MEDIUM' : 'LOW'}
          explanation={result.reasoning.join(' • ')}
          darkMode={darkMode}
          expanded={expandedCard === 'strategy'}
          onToggle={() => setExpandedCard(expandedCard === 'strategy' ? null : 'strategy')}
          fullWidth={true}
        />
      </div>

      <style jsx>{`
        .dashboard-screen {
          max-width: 1400px;
          margin: 0 auto;
        }

        .summary-strip {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 24px 32px;
          background: ${darkMode ? 'var(--dark-bg-card)' : 'var(--bg-card)'};
          border-radius: 16px;
          margin-bottom: 32px;
          box-shadow: 0 4px 16px ${darkMode ? 'var(--dark-shadow)' : 'var(--shadow)'};
        }

        .summary-item {
          flex: 1;
        }

        .summary-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          margin-bottom: 6px;
        }

        .summary-value {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 600;
          color: ${darkMode ? 'var(--dark-text-primary)' : 'var(--text-primary)'};
        }

        .risk-badge {
          display: inline-block;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .confidence-meter {
          height: 8px;
          background: ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          border-radius: 4px;
          overflow: hidden;
          margin-top: 8px;
        }

        .confidence-fill {
          height: 100%;
          transition: width 0.8s ease;
          border-radius: 4px;
        }

        .back-btn {
          padding: 12px 24px;
          background: transparent;
          border: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          border-radius: 8px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          font-family: var(--font-body);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
          white-space: nowrap;
        }

        .back-btn:hover {
          border-color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 24px;
        }

        @media (max-width: 768px) {
          .summary-strip {
            flex-wrap: wrap;
            gap: 16px;
          }

          .summary-item {
            min-width: 45%;
          }

          .back-btn {
            width: 100%;
          }

          .cards-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </motion.div>
  );
};

// ============================================================================
// HEALTH CARD COMPONENT
// ============================================================================

const HealthCard = ({ 
  title, 
  value, 
  subtitle, 
  risk, 
  explanation, 
  darkMode, 
  expanded, 
  onToggle,
  fullWidth = false,
  showChart = false,
  chartValue = 0
}) => {
  const getRiskColor = (risk) => {
    if (risk === 'LOW') return darkMode ? '#4ADE80' : '#22C55E';
    if (risk === 'MEDIUM') return darkMode ? '#FBBF24' : '#F59E0B';
    return darkMode ? '#F87171' : '#EF4444';
  };

  return (
    <motion.div
      className={`health-card ${fullWidth ? 'full-width' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      style={{ borderLeft: `4px solid ${getRiskColor(risk)}` }}
    >
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">{subtitle}</p>
        </div>
        <button className="explain-btn" onClick={onToggle}>
          {expanded ? '−' : '?'}
        </button>
      </div>

      <div className="card-value">{value}</div>

      {showChart && (
        <div className="complexity-chart">
          <svg viewBox="0 0 100 100" className="radial-chart">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'}
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={getRiskColor(risk)}
              strokeWidth="8"
              strokeDasharray={`${(chartValue / 100) * 251.2} 251.2`}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
            />
          </svg>
        </div>
      )}

      {expanded && (
        <motion.div
          className="card-explanation"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
        >
          {explanation}
        </motion.div>
      )}

      <style jsx>{`
        .health-card {
          background: ${darkMode ? 'var(--dark-bg-card)' : 'var(--bg-card)'};
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 16px ${darkMode ? 'var(--dark-shadow)' : 'var(--shadow)'};
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .health-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 100%;
          background: linear-gradient(135deg, 
            ${darkMode ? 'rgba(201, 168, 130, 0.03)' : 'rgba(139, 115, 85, 0.03)'} 0%, 
            transparent 50%);
          pointer-events: none;
        }

        .health-card.full-width {
          grid-column: 1 / -1;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .card-title {
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          margin-bottom: 4px;
        }

        .card-subtitle {
          font-size: 13px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
        }

        .explain-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          border: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .explain-btn:hover {
          background: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          color: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          transform: scale(1.1);
        }

        .card-value {
          font-family: var(--font-display);
          font-size: 48px;
          font-weight: 700;
          color: ${darkMode ? 'var(--dark-text-primary)' : 'var(--text-primary)'};
          margin-bottom: 12px;
          line-height: 1;
        }

        .complexity-chart {
          width: 80px;
          height: 80px;
          margin: 16px 0;
        }

        .radial-chart {
          transform: scale(-1, 1);
        }

        .card-explanation {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          font-size: 14px;
          line-height: 1.6;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
        }
      `}</style>
    </motion.div>
  );
};

export default DashboardScreen;
export { HealthCard };
