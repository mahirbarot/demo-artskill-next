/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Project, ProjectStatus, ProjectPriority } from '@/types';

export interface AuthStatusResponse {
  authenticated: boolean;
  username?: string;
}

export interface SettingsResponse {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  businessHours: string;
  supabaseConnected: boolean;
}

export async function loginAdmin(username: string, password: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (res.ok) {
      return { success: true };
    }
    return { success: false, error: data.error || 'Invalid credentials' };
  } catch {
    return { success: false, error: 'Network error occurred during login.' };
  }
}

export async function logoutAdmin(): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function checkAuthStatus(): Promise<AuthStatusResponse> {
  try {
    const res = await fetch('/api/auth/status');
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error('Failed to verify auth status:', e);
  }
  return { authenticated: false };
}

export async function getProjects(): Promise<{ data: Project[]; source: string }> {
  try {
    const res = await fetch('/api/projects');
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch projects:', error);
  }
  return { data: [], source: 'error_fallback' };
}

export async function submitProject(
  projectData: Record<string, string>,
  file?: File | null
): Promise<{ success: boolean; data?: Project; error?: string }> {
  try {
    const formData = new FormData();
    Object.entries(projectData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
    if (file) {
      formData.append('file', file);
    }

    const res = await fetch('/api/projects', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (res.ok) {
      return { success: true, data: data.data };
    }
    return { success: false, error: data.error || 'Failed to submit project' };
  } catch {
    return { success: false, error: 'Network error during project submission.' };
  }
}

export async function getProjectFileUrl(projectId: string): Promise<{ url: string; fileName: string } | null> {
  try {
    const res = await fetch(`/api/projects/${projectId}/file`);
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch project file URL:', error);
  }
  return null;
}

export interface ProjectUpdateInput {
  status?: ProjectStatus;
  priority?: ProjectPriority;
  notes?: string;
  deadline?: string;
  comment?: string;
}

export async function updateProject(id: string, updateData: ProjectUpdateInput): Promise<{ success: boolean; data?: Project; error?: string }> {
  try {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    const data = await res.json();
    if (res.ok) {
      return { success: true, data: data.data };
    }
    return { success: false, error: data.error || 'Failed to update project' };
  } catch {
    return { success: false, error: 'Network error during project update.' };
  }
}

export async function deleteProject(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      return { success: true };
    }
    return { success: false, error: data.error || 'Failed to delete project' };
  } catch {
    return { success: false, error: 'Network error during project deletion.' };
  }
}

export async function getSettings(): Promise<SettingsResponse | null> {
  try {
    const res = await fetch('/api/settings');
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch settings:', error);
  }
  return null;
}

export async function updateSettings(settings: Partial<SettingsResponse>): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      return { success: true };
    }
    const data = await res.json();
    return { success: false, error: data.error || 'Failed to update settings' };
  } catch {
    return { success: false, error: 'Network error during settings update.' };
  }
}

export async function downloadServerLogs(): Promise<void> {
  const res = await fetch('/api/admin/logs');
  if (!res.ok) {
    throw new Error('Failed to download logs');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `has-art-skill-logs-${new Date().toISOString().slice(0, 10)}.log`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
