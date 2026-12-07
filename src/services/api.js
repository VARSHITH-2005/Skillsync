/**
 * SkillSync AI Frontend API Service Client
 * Uses relative `/api/...` endpoints ensuring seamless parity across
 * Vite local development proxy and single-deployment Vercel serverless runtime.
 */

export async function analyzeResume({ file, text, jobDescription, careerGoal }) {
  const formData = new FormData();

  if (file) {
    formData.append('resume_file', file);
  } else if (text) {
    formData.append('resume_text', text);
  }

  formData.append('job_description', jobDescription);
  if (careerGoal) {
    formData.append('career_goal', careerGoal);
  }

  const response = await fetch('/api/analyze', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Analysis failed with status ${response.status}`);
  }

  return response.json();
}

export async function getHistory() {
  const response = await fetch('/api/history');
  if (!response.ok) {
    throw new Error('Failed to fetch analysis history from Neon PostgreSQL.');
  }
  return response.json();
}

export async function getHistoryItem(id) {
  const response = await fetch(`/api/history/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch record #${id}`);
  }
  return response.json();
}

export async function deleteHistoryItem(id) {
  const response = await fetch(`/api/history/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(`Failed to delete record #${id}`);
  }
  return response.json();
}

export async function checkHealth() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}
