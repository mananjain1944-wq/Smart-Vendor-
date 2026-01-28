import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const SmartAllocationApp = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('input'); // 'input' | 'animation' | 'dashboard'
  const [vendors, setVendors] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [styleDescription, setStyleDescription] = useState('');
  const [season, setSeason] = useState('SS');
  const [orderQuantity, setOrderQuantity] = useState(10000);
  const [predictionResult, setPredictionResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // API base URL - works in both local and production
  const API_URL = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8000';

  // Load vendors on mount
  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await fetch(`${API_URL}/api/vendors`);
      const data = await response.json();
      setVendors(data.vendors);
    } catch (error) {
      console.error('Error fetching vendors:', error);
      // Fallback vendors for demo
      setVendors(['INFINITE', 'ART INDIA', 'ADORN SHOES', 'QUANTUM CREATIONS INC']);
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedVendor || !styleDescription) {
      alert('Please fill in all fields');
      return;
    }

    setCurrentScreen('animation');
    setLoading(true);

    // Wait for animation to complete
    setTimeout(async () => {
      try {
        const response = await fetch(`${API_URL}/api/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            vendor_name: selectedVendor,
            style_description: styleDescription,
            season: season,
            order_quantity: orderQuantity
          })
        });

        const result = await response.json();
        setPredictionResult(result);
        setCurrentScreen('dashboard');
      } catch (error) {
        console.error('Error:', error);
        alert('Analysis failed. Using demo data.');
        // Demo fallback
        setPredictionResult(generateDemoResult());
        setCurrentScreen('dashboard');
      } finally {
        setLoading(false);
      }
    }, 3000); // Animation duration
  };

  const generateDemoResult = () => ({
    vendor_name: selectedVendor,
    season: season,
    order_quantity: orderQuantity,
    style_complexity: {
      overall_score: 45.5,
      complexity_level: 'MEDIUM',
      risk_level: 'MEDIUM RISK'
    },
    predictions: {
      predicted_rft: 92.3,
      predicted_oql: 4.2,
      predicted_delay_days: -5.5,
      confidence_level: 'HIGH'
    },
    allocation_strategy: 'SINGLE VENDOR',
    reasoning: ['Strong RFT prediction', 'Quantity within range'],
    optimal_quantity_range: { min: 5000, max: 15000, sweet_spot: 10000 },
    overall_risk: 'LOW'
  });

  return (
    <div className={`app-container ${darkMode ? 'dark' : 'light'}`}>
      {/* Persistent Sidebar */}
      <Sidebar 
        darkMode={darkMode} 
        setDarkMode={setDarkMode}
        vendors={vendors}
        onReset={() => setCurrentScreen('input')}
      />

      {/* Main Content */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          {currentScreen === 'input' && (
            <InputScreen
              key="input"
              vendors={vendors}
              selectedVendor={selectedVendor}
              setSelectedVendor={setSelectedVendor}
              styleDescription={styleDescription}
              setStyleDescription={setStyleDescription}
              season={season}
              setSeason={setSeason}
              orderQuantity={orderQuantity}
              setOrderQuantity={setOrderQuantity}
              onRunAnalysis={handleRunAnalysis}
              darkMode={darkMode}
            />
          )}

          {currentScreen === 'animation' && (
            <AnimationScreen key="animation" darkMode={darkMode} />
          )}

          {currentScreen === 'dashboard' && predictionResult && (
            <DashboardScreen
              key="dashboard"
              result={predictionResult}
              darkMode={darkMode}
              onBack={() => setCurrentScreen('input')}
            />
          )}
        </AnimatePresence>
      </main>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          --font-display: 'Cormorant', serif;
          --font-body: 'DM Sans', sans-serif;
          
          /* Light mode */
          --bg-primary: #FAF8F3;
          --bg-secondary: #FFFFFF;
          --bg-card: #FFFFFF;
          --text-primary: #2C2416;
          --text-secondary: #6B6458;
          --accent-primary: #8B7355;
          --accent-secondary: #C9A882;
          --border-color: #E8E3D8;
          --shadow: rgba(44, 36, 22, 0.08);
          
          /* Dark mode */
          --dark-bg-primary: #1A1614;
          --dark-bg-secondary: #242220;
          --dark-bg-card: #2D2A27;
          --dark-text-primary: #F5F1E8;
          --dark-text-secondary: #B8B0A3;
          --dark-accent-primary: #C9A882;
          --dark-accent-secondary: #8B7355;
          --dark-border-color: #3A3632;
          --dark-shadow: rgba(0, 0, 0, 0.3);
        }

        body {
          font-family: var(--font-body);
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }

        .app-container {
          display: flex;
          min-height: 100vh;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .app-container.light {
          background: var(--bg-primary);
          color: var(--text-primary);
        }

        .app-container.dark {
          background: var(--dark-bg-primary);
          color: var(--dark-text-primary);
        }

        .main-content {
          flex: 1;
          margin-left: 280px;
          padding: 40px;
          min-height: 100vh;
        }

        @media (max-width: 968px) {
          .main-content {
            margin-left: 0;
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// SIDEBAR COMPONENT
// ============================================================================

const Sidebar = ({ darkMode, setDarkMode, vendors, onReset }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVendors = vendors.filter(v => 
    v.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.aside
      className="sidebar"
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', damping: 20 }}
    >
      <div className="sidebar-header">
        <h1 className="brand-title">Smart Allocation</h1>
        <p className="brand-subtitle">Vendor Intelligence</p>
      </div>

      <div className="sidebar-content">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search vendors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {searchQuery && filteredVendors.length > 0 && (
          <div className="vendor-list">
            {filteredVendors.slice(0, 5).map(vendor => (
              <div key={vendor} className="vendor-item">{vendor}</div>
            ))}
          </div>
        )}

        <button className="sidebar-btn" onClick={onReset}>
          View Vendor History
        </button>

        <div className="theme-toggle">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="theme-btn"
          >
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      </div>

      <style jsx>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          width: 280px;
          height: 100vh;
          background: ${darkMode ? 'var(--dark-bg-secondary)' : 'var(--bg-secondary)'};
          border-right: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          z-index: 100;
        }

        .sidebar-header {
          margin-bottom: 48px;
        }

        .brand-title {
          font-family: var(--font-display);
          font-size: 32px;
          font-weight: 600;
          line-height: 1.2;
          color: ${darkMode ? 'var(--dark-text-primary)' : 'var(--text-primary)'};
          margin-bottom: 4px;
        }

        .brand-subtitle {
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .sidebar-content {
          flex: 1;
        }

        .search-box {
          margin-bottom: 24px;
        }

        .search-input {
          width: 100%;
          padding: 12px 16px;
          background: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          border: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          border-radius: 8px;
          color: ${darkMode ? 'var(--dark-text-primary)' : 'var(--text-primary)'};
          font-family: var(--font-body);
          font-size: 14px;
          transition: all 0.3s;
        }

        .search-input:focus {
          outline: none;
          border-color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .vendor-list {
          margin-bottom: 24px;
          max-height: 200px;
          overflow-y: auto;
        }

        .vendor-item {
          padding: 8px 12px;
          font-size: 13px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          cursor: pointer;
          border-radius: 6px;
          transition: all 0.2s;
        }

        .vendor-item:hover {
          background: ${darkMode ? 'var(--dark-bg-card)' : 'var(--bg-card)'};
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .sidebar-btn {
          width: 100%;
          padding: 12px 16px;
          background: transparent;
          border: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          border-radius: 8px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          font-family: var(--font-body);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
          margin-bottom: 16px;
        }

        .sidebar-btn:hover {
          background: ${darkMode ? 'var(--dark-bg-card)' : 'var(--bg-card)'};
          border-color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .theme-toggle {
          margin-top: auto;
          padding-top: 24px;
          border-top: 1px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
        }

        .theme-btn {
          width: 100%;
          padding: 12px 16px;
          background: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          border: none;
          border-radius: 8px;
          color: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          font-family: var(--font-body);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .theme-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px ${darkMode ? 'var(--dark-shadow)' : 'var(--shadow)'};
        }

        @media (max-width: 968px) {
          .sidebar {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </motion.aside>
  );
};

// ============================================================================
// INPUT SCREEN
// ============================================================================

const InputScreen = ({
  vendors,
  selectedVendor,
  setSelectedVendor,
  styleDescription,
  setStyleDescription,
  season,
  setSeason,
  orderQuantity,
  setOrderQuantity,
  onRunAnalysis,
  darkMode
}) => {
  return (
    <motion.div
      className="input-screen"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      <div className="input-container">
        <h2 className="screen-title">New Allocation Analysis</h2>
        <p className="screen-subtitle">Configure your allocation parameters</p>

        <div className="input-grid">
          {/* Vendor Selection */}
          <div className="input-group">
            <label className="input-label">Vendor</label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="input-select"
            >
              <option value="">Select vendor...</option>
              {vendors.map(vendor => (
                <option key={vendor} value={vendor}>{vendor}</option>
              ))}
            </select>
          </div>

          {/* Season */}
          <div className="input-group">
            <label className="input-label">Season</label>
            <div className="season-toggle">
              <button
                className={`season-btn ${season === 'SS' ? 'active' : ''}`}
                onClick={() => setSeason('SS')}
              >
                SS (Spring/Summer)
              </button>
              <button
                className={`season-btn ${season === 'AW' ? 'active' : ''}`}
                onClick={() => setSeason('AW')}
              >
                AW (Autumn/Winter)
              </button>
            </div>
          </div>

          {/* Style Description */}
          <div className="input-group full-width">
            <label className="input-label">Style Description / Tech Pack</label>
            <textarea
              value={styleDescription}
              onChange={(e) => setStyleDescription(e.target.value)}
              placeholder="Describe the style: fabric type, embellishments, construction details, processes..."
              className="input-textarea"
              rows={6}
            />
            <p className="input-hint">💡 Tip: Include fabric type, embellishments, and special processes for accurate analysis</p>
          </div>

          {/* Order Quantity */}
          <div className="input-group full-width">
            <label className="input-label">Order Quantity</label>
            <div className="quantity-display">{orderQuantity.toLocaleString()} units</div>
            <input
              type="range"
              min="1000"
              max="100000"
              step="1000"
              value={orderQuantity}
              onChange={(e) => setOrderQuantity(parseInt(e.target.value))}
              className="quantity-slider"
            />
            <div className="quantity-markers">
              <span>1K</span>
              <span>25K</span>
              <span>50K</span>
              <span>75K</span>
              <span>100K</span>
            </div>
          </div>
        </div>

        <button
          onClick={onRunAnalysis}
          className="run-analysis-btn"
          disabled={!selectedVendor || !styleDescription}
        >
          <span>Run Analysis</span>
          <span className="btn-icon">→</span>
        </button>
      </div>

      <style jsx>{`
        .input-screen {
          max-width: 900px;
          margin: 0 auto;
        }

        .input-container {
          background: ${darkMode ? 'var(--dark-bg-card)' : 'var(--bg-card)'};
          border-radius: 24px;
          padding: 48px;
          box-shadow: 0 8px 32px ${darkMode ? 'var(--dark-shadow)' : 'var(--shadow)'};
        }

        .screen-title {
          font-family: var(--font-display);
          font-size: 48px;
          font-weight: 600;
          margin-bottom: 8px;
          color: ${darkMode ? 'var(--dark-text-primary)' : 'var(--text-primary)'};
        }

        .screen-subtitle {
          font-size: 16px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          margin-bottom: 40px;
        }

        .input-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          margin-bottom: 40px;
        }

        .input-group {
          display: flex;
          flex-direction: column;
        }

        .input-group.full-width {
          grid-column: 1 / -1;
        }

        .input-label {
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.3px;
          text-transform: uppercase;
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          margin-bottom: 12px;
        }

        .input-select,
        .input-textarea {
          width: 100%;
          padding: 16px;
          background: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          border: 2px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          border-radius: 12px;
          color: ${darkMode ? 'var(--dark-text-primary)' : 'var(--text-primary)'};
          font-family: var(--font-body);
          font-size: 15px;
          transition: all 0.3s;
        }

        .input-select:focus,
        .input-textarea:focus {
          outline: none;
          border-color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .input-textarea {
          resize: vertical;
        }

        .input-hint {
          margin-top: 8px;
          font-size: 13px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
        }

        .season-toggle {
          display: flex;
          gap: 12px;
        }

        .season-btn {
          flex: 1;
          padding: 16px;
          background: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          border: 2px solid ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          border-radius: 12px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          font-family: var(--font-body);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
        }

        .season-btn.active {
          background: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          border-color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          color: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
        }

        .quantity-display {
          font-family: var(--font-display);
          font-size: 48px;
          font-weight: 600;
          text-align: center;
          margin-bottom: 24px;
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        .quantity-slider {
          width: 100%;
          height: 8px;
          border-radius: 4px;
          background: ${darkMode ? 'var(--dark-border-color)' : 'var(--border-color)'};
          outline: none;
          cursor: pointer;
        }

        .quantity-markers {
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          font-size: 12px;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
        }

        .run-analysis-btn {
          width: 100%;
          padding: 20px 32px;
          background: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
          border: none;
          border-radius: 12px;
          color: ${darkMode ? 'var(--dark-bg-primary)' : 'var(--bg-primary)'};
          font-family: var(--font-body);
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .run-analysis-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px ${darkMode ? 'var(--dark-shadow)' : 'var(--shadow)'};
        }

        .run-analysis-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-icon {
          font-size: 24px;
          transition: transform 0.3s;
        }

        .run-analysis-btn:hover .btn-icon {
          transform: translateX(4px);
        }

        @media (max-width: 768px) {
          .input-grid {
            grid-template-columns: 1fr;
          }

          .input-container {
            padding: 32px 24px;
          }

          .screen-title {
            font-size: 36px;
          }
        }
      `}</style>
    </motion.div>
  );
};

// ============================================================================
// ANIMATION SCREEN (Fiber → Garment)
// ============================================================================

const AnimationScreen = ({ darkMode }) => {
  return (
    <motion.div
      className="animation-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="animation-container">
        <motion.div
          className="animation-stage"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Fiber */}
          <motion.div
            className="stage-item fiber"
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="stage-icon">🧵</div>
            <div className="stage-label">Fiber</div>
          </motion.div>

          {/* Yarn */}
          <motion.div
            className="stage-item yarn"
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <div className="stage-icon">🪡</div>
            <div className="stage-label">Yarn</div>
          </motion.div>

          {/* Fabric */}
          <motion.div
            className="stage-item fabric"
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.5 }}
          >
            <div className="stage-icon">🧶</div>
            <div className="stage-label">Fabric</div>
          </motion.div>

          {/* Cutting */}
          <motion.div
            className="stage-item cutting"
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.5 }}
          >
            <div className="stage-icon">✂️</div>
            <div className="stage-label">Cutting</div>
          </motion.div>

          {/* Sewing */}
          <motion.div
            className="stage-item sewing"
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.8, duration: 0.5 }}
          >
            <div className="stage-icon">🪡</div>
            <div className="stage-label">Sewing</div>
          </motion.div>

          {/* Finished Garment */}
          <motion.div
            className="stage-item garment"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 2.2, duration: 0.6, type: 'spring' }}
          >
            <div className="stage-icon final">👔</div>
            <div className="stage-label">Finished</div>
          </motion.div>
        </motion.div>

        <motion.p
          className="animation-text"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
        >
          Analyzing allocation...
        </motion.p>
      </div>

      <style jsx>{`
        .animation-screen {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: calc(100vh - 80px);
        }

        .animation-container {
          text-align: center;
        }

        .animation-stage {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 32px;
          margin-bottom: 40px;
          flex-wrap: wrap;
        }

        .stage-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .stage-icon {
          font-size: 48px;
          filter: grayscale(0.3);
        }

        .stage-icon.final {
          font-size: 64px;
          filter: grayscale(0);
        }

        .stage-label {
          font-size: 14px;
          font-weight: 500;
          color: ${darkMode ? 'var(--dark-text-secondary)' : 'var(--text-secondary)'};
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .animation-text {
          font-family: var(--font-display);
          font-size: 24px;
          color: ${darkMode ? 'var(--dark-accent-primary)' : 'var(--accent-primary)'};
        }

        @media (max-width: 768px) {
          .animation-stage {
            gap: 16px;
          }

          .stage-icon {
            font-size: 32px;
          }

          .stage-icon.final {
            font-size: 48px;
          }
        }
      `}</style>
    </motion.div>
  );
};

// DASHBOARD SCREEN continues in next message...

export default SmartAllocationApp;
