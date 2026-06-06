"""
Workflow Definition for the Brand Guardian AI.

Architecture:
    [START] -> [index_video_node] -> [audit_content_node] -> [END]
"""

from langgraph.graph import StateGraph, END

# Import the State Schema
from backend.src.graph.state import VideoAuditState

# Import the Functional Nodes
from backend.src.graph.nodes import (
    index_video_node,
    audit_content_node
)

def create_graph():
    """
    Constructs and compiles the LangGraph workflow.

    Returns:
        CompiledGraph: runnable graph object ready for execution.
    """
    # Initialize the Graph with the State Schema
    workflow = StateGraph(VideoAuditState)

    # Add Nodes (The Workers)
    workflow.add_node("indexer", index_video_node)
    workflow.add_node("auditor", audit_content_node)

    # Define Edges (The Logic Flow)
    # Define the entry point: When the graph starts, go to 'indexer'.
    workflow.set_entry_point("indexer")

    # Connect 'indexer' -> 'auditor'
    workflow.add_edge("indexer", "auditor")

    # Connect 'auditor' -> END
    # Once the audit is complete, the workflow finishes.
    workflow.add_edge("auditor", END)

    # Compile the Graph
    # This validates the connections and creates the executable runnable.
    app = workflow.compile()

    return app

# Expose the runnable app for import by the API or CLI
app = create_graph()