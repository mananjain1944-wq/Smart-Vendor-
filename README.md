# 🎯 Smart Allocation of Vendors

> AI-Powered Vendor Allocation Decision Intelligence for Apparel Industry

![Status](https://img.shields.io/badge/status-production--ready-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 📖 Overview

**Smart Allocation of Vendors** is a complete AI-powered decision intelligence system that helps apparel teams make optimal vendor allocation decisions based on:

- Historical vendor performance
- Style complexity analysis
- Order quantity optimization
- Defect risk prediction
- Delivery probability forecasting

---

## ✨ Features

### 🎨 Beautiful Web Interface
- Modern, fashion-inspired UI design
- Dark/Light mode toggle
- Fiber-to-garment animation sequence
- Interactive health card dashboard
- Responsive design for all devices

### 🧠 AI Intelligence
- Analyzes 30+ fabric types
- Detects 20+ embellishment patterns
- Predicts RFT (Right First Time) accuracy
- Forecasts OQL (Outgoing Quality Level)
- Calculates optimal quantity ranges
- Recommends single vs split allocation

### 📊 Data-Driven Decisions
- Based on 1,518 inspection records
- 23 vendor profiles loaded
- Learns from user feedback
- Improves predictions over time
- Expandable with more data

### 🚀 Production-Ready
- FastAPI backend with REST API
- React frontend with Framer Motion
- SQLite learning database
- Cloud deployment configured
- Gemini AI integration ready

---

## 🚀 Quick Start

### Local Development

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python main.py
# Runs on http://localhost:8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### Cloud Deployment

**Backend → Railway:**
```bash
# Push to GitHub, connect Railway, auto-deploys!
```

**Frontend → Vercel:**
```bash
# Push to GitHub, connect Vercel, auto-deploys!
```

See `DEPLOYMENT_GUIDE.md` for detailed instructions.

---

## 📂 Project Structure

```
smart-allocation-app/
├── backend/                    # Python FastAPI server
│   ├── main.py                # API endpoints
│   ├── smart_allocation_system.py  # Prediction engine
│   ├── cleaned_vendor_data.json    # Vendor database
│   └── requirements.txt       # Python dependencies
│
├── frontend/                  # React application
│   ├── src/
│   │   ├── App.jsx           # Main app component
│   │   ├── Dashboard.jsx     # Results dashboard
│   │   └── main.jsx          # Entry point
│   ├── index.html
│   └── package.json          # Node dependencies
│
├── DEPLOYMENT_GUIDE.md        # Complete deployment instructions
├── COMPLETE_SYSTEM_SUMMARY.md # Full system documentation
└── README.md                  # This file
```

---

## 🎯 How It Works

### 1. **Input**
User provides:
- Vendor name
- Style description (fabric, embellishments, processes)
- Season (SS/AW)
- Order quantity

### 2. **AI Analysis**
System analyzes:
- **Style Complexity** (0-100 score)
  - Fabric difficulty
  - Embellishment complexity
  - Operation count
  - Special processes
  
- **Vendor Performance**
  - Historical RFT rate
  - OQL track record
  - Delivery performance
  - Optimal quantity range

### 3. **Prediction**
AI predicts:
- RFT percentage
- OQL risk level
- Delay probability
- Defect types
- Allocation strategy

### 4. **Recommendation**
System recommends:
- Single vendor or split allocation
- Optimal quantity range
- Risk mitigation strategies
- Quality checkpoints

---

## 📊 Dashboard Cards

The dashboard displays 6 health cards:

1. **RFT Forecast** - Right First Time prediction
2. **OQL Risk** - Outgoing Quality Level forecast
3. **Delay Probability** - Delivery timing prediction
4. **Style DNA** - Complexity analysis with radial chart
5. **Optimal Quantity** - Recommended order size
6. **Allocation Strategy** - Single vs split recommendation

Each card:
- Shows key metric in large display font
- Color-coded risk level (green/yellow/red)
- Expandable explanation on click
- Smooth animations and hover effects

---

## 🔮 Future Enhancements

### Ready to Activate
- [ ] Gemini AI for PDF tech pack analysis
- [ ] Image recognition for style complexity
- [ ] Excel data upload and auto-merge
- [ ] Learning from actual outcomes

### Planned Features
- [ ] User authentication
- [ ] Multi-vendor comparison
- [ ] Historical trend analysis
- [ ] Export PDF reports
- [ ] Email notifications
- [ ] ERP system integration

---

## 🛠️ Tech Stack

**Backend:**
- Python 3.8+
- FastAPI (REST API)
- Pandas (data processing)
- SQLite (learning database)
- Google Generative AI (Gemini - ready)

**Frontend:**
- React 18
- Vite (build tool)
- Framer Motion (animations)
- Custom CSS (fashion-inspired design)

**Deployment:**
- Railway (backend hosting)
- Vercel (frontend hosting)
- GitHub (version control)

---

## 📖 Documentation

- **[Deployment Guide](DEPLOYMENT_GUIDE.md)** - Step-by-step deployment instructions
- **[Complete System Summary](COMPLETE_SYSTEM_SUMMARY.md)** - Full system documentation
- **Code Comments** - Inline documentation in all files

---

## 🎓 Learning System

The system learns from user feedback:

1. Every prediction is saved to database
2. User can mark predictions as accepted/rejected
3. Actual outcomes can be recorded
4. System adjusts future predictions based on real data
5. Confidence levels improve over time

**Current Learning Database:**
- Predictions table (stores all analyses)
- Data sources table (tracks uploaded data)
- Analytics endpoint (shows learning stats)

---

## 🔒 Security & Privacy

- CORS configured for production
- Environment variables for sensitive data
- SQLite database with proper schema
- No hardcoded credentials
- Gemini API key stored securely

---

## 📈 Performance

**Frontend:**
- Vite for blazing-fast builds
- Code splitting
- Lazy loading
- Optimized animations

**Backend:**
- FastAPI async support
- Efficient pandas operations
- Indexed database queries
- Minimal API calls

---

## 🤝 Contributing

This is a production system built for a specific business use case. To extend:

1. Add more vendor data via Excel upload
2. Configure Gemini API for advanced analysis
3. Customize UI colors and branding
4. Add new health cards to dashboard
5. Integrate with existing systems

---

## 📝 License

MIT License - Feel free to use and modify for your organization.

---

## 🙏 Acknowledgments

Built with:
- FastAPI framework
- React library
- Framer Motion animations
- Google Gemini AI (ready to integrate)

---

## 📞 Support

For questions or issues:
1. Check `DEPLOYMENT_GUIDE.md`
2. Review `COMPLETE_SYSTEM_SUMMARY.md`
3. Read code comments
4. Check browser console (F12)
5. Check backend logs

---

## 🎉 Ready to Deploy!

This system is **production-ready** and can be deployed immediately.

**Test it locally first, then deploy to cloud!**

See `DEPLOYMENT_GUIDE.md` for step-by-step instructions.

---

**Built with ❤️ for the Apparel Industry**  
**Version 1.0.0** | **January 2026**
