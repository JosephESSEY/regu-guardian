"""
Main Execution Entry Point for Brand Guardian AI.

"""

import uuid      
import json      
import logging   
from pprint import pprint  


# Load environment variables from .env file
# This reads API keys, database credentials, etc. without hardcoding them
from dotenv import load_dotenv
load_dotenv(override=True)  # override=True means .env values take priority over system variables

# Import the main workflow graph
from backend.src.graph.workflow import app

# Configure logging - sets up the "flight recorder" for your application
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'  
)
logger = logging.getLogger("brand-guardian-runner") 
def run_cli_simulation():
    """
    Simulates a Video Compliance Audit request

    This function orchestrates the entire audit process:
    - Creates a unique session ID
    - Prepares the video URL and metadata
    - Runs it through the AI workflow
    - Displays the compliance results
    """
    
    # GENERATE SESSION ID

    session_id = str(uuid.uuid4())  # uuid4() generates random UUID
    logger.info(f"Starting Audit Session: {session_id}")  # Log to console/file

    # ========== STEP 2: DEFINE INITIAL STATE ==========
    # This dictionary contains all the input data for the workflow
    # Think of it as the "intake form" for the compliance audit
    initial_inputs = {
        # The YouTube video to audit
        "video_url": "https://youtu.be/dT7S75eYhcQ",
        
        # Shortened video ID for easier tracking (first 8 chars of session ID)
        # Example: "vid_ce6c43bb"
        "video_id": f"vid_{session_id[:8]}",
        
        # list that will store compliance violations found
        # Will be populated by the Auditor node
        "compliance_results": [],
        
        # list for any errors during processing
        # Example: ["Download failed", "Transcript unavailable"]
        "errors": []
    }

    # DISPLAY SECTION: INPUT SUMMARY
    print("\n--- 1. INITIALIZING WORKFLOW ---")
    print(f"I {json.dumps(initial_inputs, indent=2)}")

    # EXECUTE GRAPH
    try:
        final_state = app.invoke(initial_inputs)
        
        print("\n--- 2. WORKFLOW EXECUTION COMPLETE ---")
        
        # Display a formatted compliance report
        
        print("\n=== COMPLIANCE AUDIT REPORT ===")
        
        print(f"Video ID:    {final_state.get('video_id')}")
        
        print(f"Status:      {final_state.get('final_status')}")
        
        # IOLATIONS SECTION 
        print("\n[ VIOLATIONS DETECTED ]")
        
        # Extract the list of compliance violations
        results = final_state.get('compliance_results', [])
        
        if results:
            for issue in results:
                # Example output: "- [CRITICAL] Misleading Claims: Absolute guarantee detected"
                print(f"- [{issue.get('severity')}] {issue.get('category')}: {issue.get('description')}")
        else:
            print("No violations found.")

        # SUMMARY SECTION
        print("\n[ FINAL SUMMARY ]")
        # Displays the AI-generated natural language summary
        print(final_state.get('final_report'))

    except Exception as e:
        # If anything breaks, log the error
        logger.error(f"Workflow Execution Failed: {str(e)}")

        raise e



if __name__ == "__main__":
    run_cli_simulation() 



