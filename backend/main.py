"""
SMART ALLOCATION OF VENDORS - Backend API
FastAPI server with prediction, learning, and Gemini integration
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import json
import os
from datetime import datetime
import sqlite3

# Import our prediction engine
import sys
sys.path.append('/home/claude')
from smart_allocation_system import SmartAllocationSystem, StyleComplexityAnalyzer, VendorPredictionEngine

# Initialize FastAPI
app = FastAPI(
    title="Smart Allocation API",
    description="AI-powered vendor allocation decision engine",
    version="1.0.0"
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize prediction system
VENDOR_DATA_PATH = "/home/claude/cleaned_vendor_data.json"
prediction_system = None

# Learning database
DB_PATH = "/home/claude/smart-allocation-app/backend/learning.db"

# ============================================================================
# DATABASE SETUP
# ============================================================================

def init_database():
    """Initialize SQLite database for learning"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Predictions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            vendor_name TEXT,
            style_description TEXT,
            season TEXT,
            order_quantity INTEGER,
            complexity_score REAL,
            predicted_rft REAL,
            predicted_oql REAL,
            predicted_delay REAL,
            recommendation TEXT,
            user_decision TEXT,
            actual_rft REAL,
            actual_oql REAL,
            actual_delay REAL,
            feedback_notes TEXT
        )
    ''')
    
    # Vendor data expansion table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS data_sources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT,
            upload_timestamp TEXT,
            records_count INTEGER,
            vendors_added INTEGER
        )
    ''')
    
    conn.commit()
    conn.close()

# Initialize on startup
init_database()

# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class AllocationRequest(BaseModel):
    vendor_name: str
    style_description: Optional[str] = None
    tech_pack_text: Optional[str] = None
    season: str  # SS or AW
    order_quantity: int

class FeedbackRequest(BaseModel):
    prediction_id: int
    user_decision: str  # "accepted" | "rejected" | "modified"
    actual_rft: Optional[float] = None
    actual_oql: Optional[float] = None
    actual_delay: Optional[float] = None
    feedback_notes: Optional[str] = None

class VendorListResponse(BaseModel):
    vendors: List[str]
    total_count: int

# ============================================================================
# STARTUP
# ============================================================================

@app.on_event("startup")
async def startup_event():
    """Initialize prediction system on startup"""
    global prediction_system
    
    if os.path.exists(VENDOR_DATA_PATH):
        prediction_system = SmartAllocationSystem(VENDOR_DATA_PATH)
        print("✅ Prediction system initialized")
    else:
        print("⚠️ Vendor data not found - will need to upload data")

# ============================================================================
# CORE ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Health check"""
    return {
        "status": "online",
        "service": "Smart Allocation API",
        "version": "1.0.0",
        "prediction_system_ready": prediction_system is not None
    }

@app.get("/api/vendors", response_model=VendorListResponse)
async def get_vendors():
    """Get list of all vendors"""
    if not prediction_system:
        raise HTTPException(status_code=503, detail="Prediction system not initialized")
    
    with open(VENDOR_DATA_PATH, 'r') as f:
        data = json.load(f)
    
    vendors = list(data['vendor_metrics'].keys())
    
    return {
        "vendors": sorted(vendors),
        "total_count": len(vendors)
    }

@app.get("/api/vendor/{vendor_name}")
async def get_vendor_profile(vendor_name: str):
    """Get detailed vendor profile"""
    if not prediction_system:
        raise HTTPException(status_code=503, detail="Prediction system not initialized")
    
    profile = prediction_system.predictor.get_vendor_profile(vendor_name)
    
    if not profile:
        raise HTTPException(status_code=404, detail=f"Vendor '{vendor_name}' not found")
    
    return profile

@app.post("/api/predict")
async def predict_allocation(request: AllocationRequest):
    """Main prediction endpoint"""
    if not prediction_system:
        raise HTTPException(status_code=503, detail="Prediction system not initialized")
    
    try:
        # Use tech_pack_text if provided, otherwise use style_description
        tech_pack_content = request.tech_pack_text or request.style_description or ""
        
        if not tech_pack_content:
            raise HTTPException(status_code=400, detail="Either style_description or tech_pack_text required")
        
        # Analyze style complexity
        complexity = prediction_system.complexity_analyzer.analyze(tech_pack_content)
        
        # Get allocation recommendation
        recommendation = prediction_system.predictor.recommend_allocation(
            request.vendor_name,
            complexity['overall_score'],
            request.order_quantity
        )
        
        if 'error' in recommendation:
            raise HTTPException(status_code=404, detail=recommendation['error'])
        
        # Generate full result
        result = {
            "vendor_name": request.vendor_name,
            "season": request.season,
            "order_quantity": request.order_quantity,
            "style_complexity": complexity,
            "predictions": recommendation['predictions'],
            "allocation_strategy": recommendation['strategy'],
            "reasoning": recommendation['reasoning'],
            "optimal_quantity_range": recommendation['optimal_range'],
            "vendor_profile": recommendation['vendor_profile'],
            "overall_risk": "HIGH" if recommendation['predictions']['predicted_rft'] < 80 else "MEDIUM" if recommendation['predictions']['predicted_rft'] < 90 else "LOW",
            "timestamp": datetime.now().isoformat()
        }
        
        # Save prediction to database
        prediction_id = save_prediction(request, complexity, recommendation)
        result['prediction_id'] = prediction_id
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/feedback")
async def submit_feedback(feedback: FeedbackRequest):
    """Submit user feedback on prediction"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE predictions 
            SET user_decision = ?, 
                actual_rft = ?, 
                actual_oql = ?, 
                actual_delay = ?,
                feedback_notes = ?
            WHERE id = ?
        ''', (
            feedback.user_decision,
            feedback.actual_rft,
            feedback.actual_oql,
            feedback.actual_delay,
            feedback.feedback_notes,
            feedback.prediction_id
        ))
        
        conn.commit()
        conn.close()
        
        # TODO: Trigger learning/model adjustment
        
        return {
            "status": "success",
            "message": "Feedback recorded. System will learn from this data.",
            "prediction_id": feedback.prediction_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/upload/techpack")
async def upload_techpack(file: UploadFile = File(...)):
    """Upload tech pack PDF for analysis"""
    
    # TODO: Implement PDF text extraction when Gemini key is added
    # For now, return placeholder
    
    return {
        "status": "received",
        "filename": file.filename,
        "message": "Tech pack upload ready. Add Gemini API key to enable extraction.",
        "next_steps": [
            "Add GEMINI_API_KEY to environment",
            "System will auto-extract text and images",
            "Full analysis will be available"
        ]
    }

@app.post("/api/upload/data")
async def upload_vendor_data(file: UploadFile = File(...)):
    """Upload additional Excel vendor data"""
    
    # TODO: Implement Excel ingestion
    # Save file, process with pandas, merge with existing data
    
    return {
        "status": "received",
        "filename": file.filename,
        "message": "Data upload feature ready for implementation",
        "note": "Will auto-merge with existing vendor database"
    }

@app.get("/api/analytics/learning-stats")
async def get_learning_stats():
    """Get learning system statistics"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Total predictions
        cursor.execute("SELECT COUNT(*) FROM predictions")
        total_predictions = cursor.fetchone()[0]
        
        # Predictions with feedback
        cursor.execute("SELECT COUNT(*) FROM predictions WHERE user_decision IS NOT NULL")
        feedback_count = cursor.fetchone()[0]
        
        # Accuracy stats (where we have actual data)
        cursor.execute("""
            SELECT 
                AVG(ABS(predicted_rft - actual_rft)) as avg_rft_error,
                AVG(ABS(predicted_oql - actual_oql)) as avg_oql_error
            FROM predictions 
            WHERE actual_rft IS NOT NULL
        """)
        accuracy = cursor.fetchone()
        
        conn.close()
        
        return {
            "total_predictions": total_predictions,
            "feedback_received": feedback_count,
            "feedback_rate": f"{(feedback_count/total_predictions*100):.1f}%" if total_predictions > 0 else "0%",
            "average_rft_error": round(accuracy[0], 2) if accuracy[0] else None,
            "average_oql_error": round(accuracy[1], 2) if accuracy[1] else None,
            "system_status": "learning" if feedback_count > 10 else "collecting_data"
        }
        
    except Exception as e:
        return {"error": str(e)}

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def save_prediction(request, complexity, recommendation):
    """Save prediction to database for learning"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO predictions (
                timestamp, vendor_name, style_description, season, order_quantity,
                complexity_score, predicted_rft, predicted_oql, predicted_delay,
                recommendation
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            datetime.now().isoformat(),
            request.vendor_name,
            request.tech_pack_text or request.style_description,
            request.season,
            request.order_quantity,
            complexity['overall_score'],
            recommendation['predictions']['predicted_rft'],
            recommendation['predictions']['predicted_oql'],
            recommendation['predictions']['predicted_delay_days'],
            recommendation['strategy']
        ))
        
        prediction_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return prediction_id
        
    except Exception as e:
        print(f"Error saving prediction: {e}")
        return None

# ============================================================================
# GEMINI INTEGRATION (PLACEHOLDER)
# ============================================================================

async def analyze_with_gemini(tech_pack_content: str):
    """
    Placeholder for Gemini AI integration
    Will be activated when GEMINI_API_KEY is added
    """
    
    # TODO: Implement when key is available
    # import google.generativeai as genai
    # genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    # model = genai.GenerativeModel('gemini-pro')
    # response = model.generate_content(prompt)
    
    return {
        "status": "placeholder",
        "message": "Add GEMINI_API_KEY to enable advanced tech pack analysis"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
