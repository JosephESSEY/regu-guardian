const API_URL = '';

export interface ComplianceIssue {
  category: string;
  severity: 'CRITICAL' | 'MAJOR' | 'WARNING';
  description: string;
}

export interface AuditResponse {
  session_id: string;
  video_id: string;
  status: 'PASS' | 'FAIL';
  final_report: string;
  compliance_results: ComplianceIssue[];
}

export interface HealthResponse {
  status: string;
  service: string;
}

export const checkHealth = async (): Promise<HealthResponse> => {
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  return response.json();
};

export const startAudit = async (videoUrl: string): Promise<AuditResponse> => {
  const response = await fetch(`${API_URL}/audit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ video_url: videoUrl }),
  });

  if (!response.ok) {
    // FastAPI returns { "detail": "error message" } on HTTPException
    try {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Audit failed');
    } catch (e: any) {
      if (e instanceof Error && e.message !== 'Audit failed') throw e;
      throw new Error('Audit failed - server error');
    }
  }
  
  return response.json();
};
