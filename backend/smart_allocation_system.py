#!/usr/bin/env python3
"""
SMART ALLOCATION OF VENDORS - COMPLETE SYSTEM
Production-ready allocation intelligence engine
"""

import json
import re
from difflib import SequenceMatcher
import sys

# ============================================================================
# STYLE COMPLEXITY ANALYZER
# ============================================================================

class StyleComplexityAnalyzer:
    """Analyzes tech pack and calculates style complexity using fashion technologist logic"""
    
    def __init__(self):
        # Fabric complexity database (0-100 scale)
        self.fabric_complexity = {
            # High risk - lightweight/delicate
            'chiffon': 90, 'georgette': 90, 'silk': 85, 'satin': 80,
            'organza': 95, 'tulle': 85, 'crepe': 75, 'lace': 80,
            'mesh': 70, 'net': 75, 'voile': 80,
            # Medium-high risk - stretch/special
            'jersey': 60, 'spandex': 65, 'lycra': 65, 'elastane': 65,
            'velvet': 70, 'corduroy': 60, 'knit': 55, 'rib': 55,
            # Medium risk
            'cotton': 40, 'polyester': 35, 'rayon': 50, 'viscose': 50,
            'linen': 55, 'chambray': 45, 'poplin': 40,
            # Low risk - stable/easy
            'denim': 30, 'canvas': 25, 'twill': 30, 'oxford': 35,
            'drill': 30, 'khaki': 30, 'fleece': 35
        }
        
        # Embellishment complexity
        self.embellishment_complexity = {
            'embroidery': 80, 'embroidered': 80, 'hand embroidery': 95,
            'machine embroidery': 70, 'sequin': 85, 'bead': 85,
            'stone': 90, 'applique': 75, 'patch': 60,
            'smocking': 85, 'pleats': 65, 'pintuck': 70,
            'gathering': 50, 'ruffles': 60, 'frills': 60,
            'quilting': 70, 'piping': 55, 'cording': 55
        }
        
        # Process complexity
        self.process_complexity = {
            'stone wash': 70, 'enzyme wash': 65, 'acid wash': 75,
            'garment wash': 60, 'garment dye': 80, 'tie dye': 85,
            'distress': 60, 'ripped': 55, 'destroyed': 65,
            'bleach': 70, 'fade': 60, 'vintage': 65
        }
    
    def analyze(self, tech_pack_text):
        """Main analysis function - returns full complexity breakdown"""
        
        text_lower = tech_pack_text.lower()
        
        # Analyze all components
        fabric_score, fabrics = self._analyze_fabric(text_lower)
        embellishment_score, embellishments = self._analyze_embellishments(text_lower)
        process_score, processes = self._analyze_processes(text_lower)
        operation_score, operation_count = self._count_operations(text_lower)
        trim_score, trim_count, trims = self._count_trims(text_lower)
        
        # Weighted calculation (fabric is most important)
        overall_score = (
            fabric_score * 0.30 +
            embellishment_score * 0.25 +
            operation_score * 0.20 +
            trim_score * 0.15 +
            process_score * 0.10
        )
        
        # Categorize
        if overall_score < 40:
            level = "LOW"
            risk = "LOW RISK"
        elif overall_score < 65:
            level = "MEDIUM"
            risk = "MEDIUM RISK"
        else:
            level = "HIGH"
            risk = "HIGH RISK"
        
        return {
            'overall_score': round(overall_score, 1),
            'complexity_level': level,
            'risk_level': risk,
            'components': {
                'fabric': {'score': round(fabric_score, 1), 'details': fabrics},
                'embellishments': {'score': round(embellishment_score, 1), 'details': embellishments},
                'operations': {'score': round(operation_score, 1), 'count': operation_count},
                'trims': {'score': round(trim_score, 1), 'count': trim_count, 'details': trims},
                'processes': {'score': round(process_score, 1), 'details': processes}
            }
        }
    
    def _analyze_fabric(self, text):
        scores, found = [], []
        for fabric, score in self.fabric_complexity.items():
            if fabric in text:
                scores.append(score)
                found.append(fabric)
        
        if not scores:
            return 50, ['unknown fabric']
        
        avg = sum(scores) / len(scores)
        if len(scores) > 1:  # Multiple fabrics increase complexity
            avg = min(avg * 1.15, 100)
        
        return avg, found
    
    def _analyze_embellishments(self, text):
        scores, found = [], []
        for emb, score in self.embellishment_complexity.items():
            if emb in text:
                scores.append(score)
                found.append(emb)
        
        if not scores:
            return 0, []
        
        max_score = max(scores)
        if len(scores) > 2:  # Multiple embellishments compound risk
            max_score = min(max_score * 1.2, 100)
        
        return max_score, found
    
    def _analyze_processes(self, text):
        scores, found = [], []
        for proc, score in self.process_complexity.items():
            if proc in text:
                scores.append(score)
                found.append(proc)
        
        return max(scores) if scores else 0, found
    
    def _count_operations(self, text):
        indicators = ['seam', 'stitch', 'attach', 'join', 'hem', 'finish',
                     'panel', 'piece', 'pocket', 'collar', 'cuff', 'sleeve']
        count = sum(text.count(ind) for ind in indicators)
        
        if count <= 5:
            return 20, count
        elif count <= 15:
            return 50, count
        else:
            return 80, count
    
    def _count_trims(self, text):
        indicators = ['button', 'zipper', 'snap', 'hook', 'elastic', 'drawstring',
                     'rivet', 'eyelet', 'buckle', 'velcro', 'label', 'tag']
        found = [t for t in indicators if t in text]
        count = sum(text.count(t) for t in found)
        
        if count <= 2:
            return 20, count, found
        elif count <= 5:
            return 50, count, found
        else:
            return 75, count, found

# ============================================================================
# VENDOR PREDICTION ENGINE
# ============================================================================

class VendorPredictionEngine:
    """Predicts vendor performance and recommends allocation strategy"""
    
    def __init__(self, vendor_data):
        self.vendor_data = vendor_data
        self.vendor_metrics = vendor_data['vendor_metrics']
        self.vendor_defects = vendor_data['vendor_top_defects']
    
    def get_vendor_profile(self, vendor_name):
        """Get vendor profile by name"""
        vendor_clean = vendor_name.upper().strip()
        
        if vendor_clean not in self.vendor_metrics:
            return None
        
        metrics = self.vendor_metrics[vendor_clean]
        defects = self.vendor_defects.get(vendor_clean, {})
        
        return {
            'vendor_name': vendor_clean,
            'rft_percentage': metrics.get('RFT_Percentage', 0),
            'avg_pass_rate': metrics.get('Pass%_mean', 0) * 100,
            'avg_oql': metrics.get('OQL%_mean', 0) * 100,
            'avg_defect_rate': metrics.get('Defect%_mean', 0) * 100,
            'avg_delay': metrics.get('FI Delay_mean', 0),
            'avg_order_size': metrics.get('Order qty_mean', 0),
            'min_order_size': metrics.get('Order qty_min', 0),
            'max_order_size': metrics.get('Order qty_max', 0),
            'total_orders': metrics.get('Order qty_count', 0),
            'top_defects': defects
        }
    
    def predict(self, vendor_name, style_complexity_score, order_quantity):
        """Make complete prediction"""
        
        profile = self.get_vendor_profile(vendor_name)
        if not profile:
            return {'error': f"Vendor '{vendor_name}' not found"}
        
        # Base metrics
        base_rft = profile['rft_percentage']
        base_oql = profile['avg_oql']
        base_defect = profile['avg_defect_rate']
        base_delay = profile['avg_delay']
        
        # Complexity adjustment
        complexity_factor = style_complexity_score / 100.0
        
        predicted_rft = max(0, min(100, base_rft - (10 * complexity_factor)))
        predicted_oql = max(0, min(100, base_oql + (2 * complexity_factor)))
        predicted_defect = max(0, base_defect + (0.05 * complexity_factor))
        predicted_delay = base_delay + (5 * complexity_factor)
        
        # Quantity adjustment
        avg_qty = profile['avg_order_size']
        ratio = order_quantity / avg_qty if avg_qty > 0 else 1
        
        if ratio > 2.0:
            quantity_risk = "HIGH"
            predicted_rft = max(0, predicted_rft - 5)
        elif ratio > 1.5:
            quantity_risk = "MEDIUM"
            predicted_rft = max(0, predicted_rft - 2)
        elif ratio < 0.5:
            quantity_risk = "LOW"
            predicted_rft = min(100, predicted_rft + 2)
        else:
            quantity_risk = "NORMAL"
        
        # Confidence
        confidence = "HIGH" if profile['total_orders'] >= 50 else "MEDIUM" if profile['total_orders'] >= 20 else "LOW"
        
        return {
            'vendor_profile': profile,
            'predictions': {
                'predicted_rft': round(predicted_rft, 1),
                'predicted_oql': round(predicted_oql, 2),
                'predicted_defect_rate': round(predicted_defect, 3),
                'predicted_delay_days': round(predicted_delay, 1),
                'confidence_level': confidence
            },
            'quantity_risk': quantity_risk,
            'quantity_ratio': ratio
        }
    
    def recommend_allocation(self, vendor_name, style_complexity_score, order_quantity):
        """Recommend allocation strategy"""
        
        prediction = self.predict(vendor_name, style_complexity_score, order_quantity)
        
        if 'error' in prediction:
            return prediction
        
        rft = prediction['predictions']['predicted_rft']
        qty_risk = prediction['quantity_risk']
        
        # Calculate optimal range
        profile = prediction['vendor_profile']
        avg_qty = profile['avg_order_size']
        complexity_factor = style_complexity_score / 100.0
        
        if complexity_factor > 0.65:
            rec_max = avg_qty * 0.8
            rec_min = avg_qty * 0.3
        elif complexity_factor > 0.4:
            rec_max = avg_qty * 1.0
            rec_min = avg_qty * 0.5
        else:
            rec_max = avg_qty * 1.5
            rec_min = avg_qty * 0.5
        
        rec_max = min(rec_max, profile['max_order_size'] * 1.2)
        
        optimal_range = {
            'min': int(rec_min),
            'max': int(rec_max),
            'sweet_spot': int(avg_qty)
        }
        
        # Decision logic
        quantity_ok = rec_min <= order_quantity <= rec_max
        
        if rft >= 90 and quantity_ok and qty_risk != "HIGH":
            strategy = "SINGLE VENDOR"
            reasoning = [
                f"✓ Strong predicted RFT of {rft:.1f}%",
                f"✓ Quantity ({order_quantity:,}) within optimal range",
                f"✓ {qty_risk} quantity risk"
            ]
        elif rft < 85 or qty_risk == "HIGH" or (style_complexity_score > 65 and rft < 90):
            strategy = "SPLIT ALLOCATION"
            reasoning = []
            if rft < 85:
                reasoning.append(f"⚠️ Moderate RFT ({rft:.1f}%) - reduce risk by splitting")
            if qty_risk == "HIGH":
                reasoning.append(f"⚠️ Order exceeds vendor capacity")
            if style_complexity_score > 65:
                reasoning.append(f"⚠️ High complexity ({style_complexity_score}/100)")
        else:
            strategy = "SINGLE VENDOR (with monitoring)"
            reasoning = [
                f"✓ Acceptable RFT ({rft:.1f}%)",
                "⚠️ Monitor first production batch"
            ]
        
        return {
            'strategy': strategy,
            'reasoning': reasoning,
            'optimal_range': optimal_range,
            'predictions': prediction['predictions'],
            'vendor_profile': profile
        }

# ============================================================================
# MAIN ALLOCATION SYSTEM
# ============================================================================

class SmartAllocationSystem:
    """Complete allocation intelligence system"""
    
    def __init__(self, vendor_data_file):
        # Load vendor data
        with open(vendor_data_file, 'r') as f:
            vendor_data = json.load(f)
        
        # Initialize components
        self.complexity_analyzer = StyleComplexityAnalyzer()
        self.predictor = VendorPredictionEngine(vendor_data)
        
        print("✅ Smart Allocation System Initialized")
        print(f"   Loaded {vendor_data['summary']['unique_vendors']} vendors")
        print()
    
    def analyze_allocation(self, vendor_name, tech_pack_text, season, order_quantity):
        """
        Complete allocation analysis
        
        Args:
            vendor_name: Name of vendor
            tech_pack_text: Tech pack description or extracted text
            season: SS or AW
            order_quantity: Number of units
        
        Returns:
            Complete allocation recommendation with explanations
        """
        
        print("=" * 80)
        print(f"SMART ALLOCATION ANALYSIS")
        print("=" * 80)
        print(f"Vendor: {vendor_name}")
        print(f"Season: {season}")
        print(f"Quantity: {order_quantity:,} units")
        print()
        
        # Step 1: Analyze style complexity
        print("🔍 Analyzing style complexity...")
        complexity = self.complexity_analyzer.analyze(tech_pack_text)
        
        print(f"   Complexity Score: {complexity['overall_score']}/100 ({complexity['complexity_level']})")
        print(f"   Risk Level: {complexity['risk_level']}")
        
        if complexity['components']['fabric']['details']:
            print(f"   Fabrics: {', '.join(complexity['components']['fabric']['details'])}")
        if complexity['components']['embellishments']['details']:
            print(f"   Embellishments: {', '.join(complexity['components']['embellishments']['details'])}")
        print()
        
        # Step 2: Get allocation recommendation
        print("🎯 Generating allocation recommendation...")
        recommendation = self.predictor.recommend_allocation(
            vendor_name,
            complexity['overall_score'],
            order_quantity
        )
        
        if 'error' in recommendation:
            print(f"   ❌ {recommendation['error']}")
            return
        
        print(f"   Strategy: {recommendation['strategy']}")
        print(f"   Predicted RFT: {recommendation['predictions']['predicted_rft']:.1f}%")
        print(f"   Predicted OQL: {recommendation['predictions']['predicted_oql']:.2f}%")
        print(f"   Optimal Range: {recommendation['optimal_range']['min']:,} - {recommendation['optimal_range']['max']:,} units")
        print()
        
        # Step 3: Show pros/cons
        print("✓ STRENGTHS:")
        profile = recommendation['vendor_profile']
        
        if profile['rft_percentage'] >= 95:
            print(f"   • Excellent RFT ({profile['rft_percentage']:.1f}%)")
        if profile['avg_delay'] < 0:
            print(f"   • Early delivery ({abs(profile['avg_delay']):.0f} days avg)")
        if profile['total_orders'] >= 50:
            print(f"   • Extensive experience ({profile['total_orders']} orders)")
        
        print()
        print("⚠️  RISKS:")
        
        if recommendation['predictions']['predicted_rft'] < 90:
            print(f"   • Moderate predicted RFT ({recommendation['predictions']['predicted_rft']:.1f}%)")
        
        # Show top defect risks
        if profile['top_defects']:
            top_defect = list(profile['top_defects'].items())[0]
            print(f"   • Watch for: {top_defect[0]} (avg {top_defect[1]:.1f} per order)")
        
        print()
        print("📋 REASONING:")
        for reason in recommendation['reasoning']:
            print(f"   {reason}")
        
        print()
        print("=" * 80)
        
        return {
            'style_complexity': complexity,
            'recommendation': recommendation,
            'season': season
        }

# ============================================================================
# DEMO USAGE
# ============================================================================

if __name__ == "__main__":
    # Initialize system
    system = SmartAllocationSystem('cleaned_vendor_data.json')
    
    print("=" * 80)
    print("DEMO: Testing with different scenarios")
    print("=" * 80)
    print()
    
    # Scenario 1: Simple style, good vendor, normal quantity
    print("SCENARIO 1: Cotton T-shirt to INFINITE")
    print("-" * 80)
    tech_pack_1 = """
    Cotton jersey round neck t-shirt. 
    Single jersey fabric, 160 GSM.
    4 main seams: shoulder seams, side seams.
    Ribbed neck binding.
    Screen print on chest.
    Care label and size label.
    Single needle topstitch throughout.
    """
    
    result1 = system.analyze_allocation("INFINITE", tech_pack_1, "SS", 10000)
    
    print()
    print()
    
    # Scenario 2: Complex style, same vendor, large quantity
    print("SCENARIO 2: Embroidered silk dress to INFINITE (HIGH RISK)")
    print("-" * 80)
    tech_pack_2 = """
    Silk chiffon dress with hand embroidery.
    Lightweight silk chiffon fabric.
    French seams throughout.
    Invisible zipper at center back.
    Bias-cut skirt with gathering at waist.
    Hand embroidery with sequins and beads on bodice.
    Delicate fabric requires special handling.
    12 pattern pieces.
    """
    
    result2 = system.analyze_allocation("INFINITE", tech_pack_2, "AW", 50000)
    
    print()
    print()
    
    # Scenario 3: Risky vendor
    print("SCENARIO 3: Medium style to risky vendor")
    print("-" * 80)
    tech_pack_3 = """
    Cotton poplin shirt with embroidery.
    Regular cotton poplin fabric.
    Machine embroidery on collar and cuffs.
    7 buttons, button placket.
    Chest pocket with embroidered logo.
    Standard shirt construction.
    """
    
    result3 = system.analyze_allocation("PERMESHWAR FASHIONS IMPEX", tech_pack_3, "SS", 5000)
    
    print()
    print("=" * 80)
    print("✅ DEMO COMPLETE - System is working!")
    print("=" * 80)
