import uuid     
import logging  
from fastapi import FastAPI, HTTPException  

from pydantic import BaseModel  

from typing import List, Optional  


# ========== LOAD ENVIRONMENT VARIABLES ==========

from dotenv import load_dotenv
load_dotenv(override=True)  


# ========== STEP 2: INITIALIZE TELEMETRY ==========
from backend.src.api.telemetry import setup_telemetry
setup_telemetry()  
# "Activates the sensors" - starts tracking all API activity



# ========== IMPORT WORKFLOW GRAPH ==========
from backend.src.graph.workflow import app as compliance_graph


# ========== CONFIGURE LOGGING ==========
logging.basicConfig(level=logging.INFO)  

logger = logging.getLogger("api-server")  



# ========== CREATE FASTAPI APPLICATION ==========
app = FastAPI(
    title="Brand Guardian AI API",
    description="API for auditing video content against brand compliance rules.",
    version="1.0.0"
)
# FastAPI automatically creates:
# - Interactive docs at http://localhost:8000/docs
# - OpenAPI schema at http://localhost:8000/openapi.json


# ========== DEFINE DATA MODELS  ==========

# REQUEST MODEL
class AuditRequest(BaseModel):
    """
    Defines the expected structure of incoming API requests.
    
    Pydantic validates that:
    - The request contains a 'video_url' field
    - The value is a string (not int, list, etc.)
    """
    video_url: str  # Required string field


class ComplianceIssue(BaseModel):
    """
    Defines the structure of a single compliance violation.
    
    Used inside AuditResponse to represent each violation found.
    """
    category: str      # Example: "Misleading Claims"
    severity: str      # Example: "CRITICAL"
    description: str   # Example: "Absolute guarantee detected at 00:32"


# --- RESPONSE MODEL ---
class AuditResponse(BaseModel):
    """
    Defines the structure of API responses.
    
    """
    session_id: str                           # Unique audit session ID
    video_id: str                             # Shortened video identifier
    status: str                               # PASS or FAIL
    final_report: str                         # AI-generated summary
    compliance_results: List[ComplianceIssue] # List of violations (can be empty)


# STEP 7: DEFINE MAIN ENDPOINT
@app.post("/audit", response_model=AuditResponse)


async def audit_video(request: AuditRequest):
    """
    Main API endpoint that triggers the compliance audit workflow.
    
    Process:
    1. Generate unique session ID
    2. Prepare input for LangGraph workflow
    3. Invoke the graph (Indexer → Auditor)
    4. Return formatted results
    """
    
    # GENERATE SESSION ID
    session_id = str(uuid.uuid4())  
    
    video_id_short = f"vid_{session_id[:8]}"  

    # LOG INCOMING REQUEST
    logger.info(f"Received Audit Request: {request.video_url} (Session: {session_id})")

    # PREPARE GRAPH INPUT
    initial_inputs = {
        "video_url": request.video_url,  # From the API request
        "video_id": video_id_short,      # Generated ID
        "compliance_results": [],        # Will be populated by Auditor
        "errors": []                     # Tracks any processing errors
    }

    try:
        # INVOKE LANGGRAPH WORKFLOW
        final_state = compliance_graph.invoke(initial_inputs)

        return AuditResponse(
            session_id=session_id,
            video_id=final_state.get("video_id"),  
            
            status=final_state.get("final_status", "UNKNOWN"),  
            
            final_report=final_state.get("final_report", "No report generated."),
            
            compliance_results=final_state.get("compliance_results", [])
        )

    except Exception as e:
        # ERROR HANDLING
        logger.error(f"Audit Failed: {str(e)}")  
        
        raise HTTPException(
            status_code=500,
            detail=f"Workflow Execution Failed: {str(e)}"
        )
        # Example error response:
        # {
        #     "detail": "Workflow Execution Failed: YouTube download error"
        # }


# ========== STEP 8: HEALTH CHECK ENDPOINT ==========
@app.get("/health")
# ↑ GET request at http://localhost:8000/health
def health_check():
    return {
        "status": "healthy",
        "service": "Brand Guardian AI"
    }