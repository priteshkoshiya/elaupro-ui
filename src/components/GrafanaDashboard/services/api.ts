const API_BASE_URL = 'http://localhost:3000/api';

export async function saveDashboard(dashboardData: any): Promise<Response> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dashboardData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Error saving dashboard:', error);
    throw error;
  }
}

export async function loadDashboard(dashboardId: string): Promise<Response> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboards/${dashboardId}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Error loading dashboard:', error);
    throw error;
  }
}