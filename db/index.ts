/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { Project } from '@/types';
import { INITIAL_PROJECTS } from '@/data/mockData';
import { isSupabaseConfigured } from './supabase';
import * as supabaseProjects from './projects';
import * as supabaseSettings from './settings';

export type DataSource = 'supabase' | 'local_database';

const DB_PATH = path.join(process.cwd(), 'projects-db.json');
const SETTINGS_PATH = path.join(process.cwd(), 'settings-db.json');

export interface Settings {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  businessHours: string;
}

export function getDataSource(): DataSource {
  return isSupabaseConfigured() ? 'supabase' : 'local_database';
}

export async function initializeDataStore(): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseProjects.seedProjectsIfEmpty();
    await supabaseSettings.fetchSettings();
    console.log('Supabase connected — using cloud database and storage.');
    return;
  }

  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_PROJECTS, null, 2), 'utf-8');
  }
  if (!fs.existsSync(SETTINGS_PATH)) {
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(supabaseSettings.DEFAULT_SETTINGS, null, 2), 'utf-8');
  }
  console.warn('Supabase not configured — falling back to local JSON files. Not suitable for production.');
}

function readLocalProjects(): Project[] {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    }
  } catch (error) {
    console.error('Error reading local projects database:', error);
  }
  return INITIAL_PROJECTS;
}

function writeLocalProjects(projects: Project[]) {
  fs.writeFileSync(DB_PATH, JSON.stringify(projects, null, 2), 'utf-8');
}

function readLocalSettings(): Settings {
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      return JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf-8'));
    }
  } catch (error) {
    console.error('Error reading settings file:', error);
  }
  return supabaseSettings.DEFAULT_SETTINGS;
}

function writeLocalSettings(settings: Settings) {
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), 'utf-8');
}

export async function getAllProjects(): Promise<Project[]> {
  if (isSupabaseConfigured()) {
    return supabaseProjects.fetchAllProjects();
  }
  return readLocalProjects();
}

export async function replaceAllProjects(projects: Project[]): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseProjects.replaceAllProjects(projects);
    return;
  }
  writeLocalProjects(projects);
}

export async function getProject(id: string): Promise<Project | null> {
  if (isSupabaseConfigured()) {
    return supabaseProjects.getProjectById(id);
  }
  return readLocalProjects().find((p) => p.id === id) || null;
}

export async function createProject(project: Project): Promise<Project> {
  if (isSupabaseConfigured()) {
    return supabaseProjects.insertProject(project);
  }
  const projects = readLocalProjects();
  projects.unshift(project);
  writeLocalProjects(projects);
  return project;
}

export async function saveProject(project: Project): Promise<Project> {
  if (isSupabaseConfigured()) {
    return supabaseProjects.updateProjectById(project.id, project);
  }
  const projects = readLocalProjects();
  const index = projects.findIndex((p) => p.id === project.id);
  if (index === -1) {
    throw new Error('Project not found.');
  }
  projects[index] = project;
  writeLocalProjects(projects);
  return project;
}

export async function nextProjectId(): Promise<string> {
  if (isSupabaseConfigured()) {
    return supabaseProjects.generateNextProjectId();
  }
  const projects = readLocalProjects();
  const projectNumbers = projects.map((p) => {
    const match = p.id.match(/HAS-(\d+)/);
    return match ? parseInt(match[1], 10) : 8100;
  });
  const nextIdNum = projectNumbers.length > 0 ? Math.max(...projectNumbers) + 1 : 8107;
  return `HAS-${nextIdNum}`;
}

export async function getSettings(): Promise<Settings> {
  if (isSupabaseConfigured()) {
    return supabaseSettings.fetchSettings();
  }
  return readLocalSettings();
}

export async function saveSettings(settings: Settings): Promise<Settings> {
  if (isSupabaseConfigured()) {
    return supabaseSettings.updateSettings(settings);
  }
  writeLocalSettings(settings);
  return settings;
}

export async function uploadFileForProject(
  projectId: string,
  fileName: string,
  buffer: Buffer,
  mimeType: string
): Promise<{ storagePath: string; fileUrl: string }> {
  if (!isSupabaseConfigured()) {
    throw new Error('File storage requires Supabase configuration.');
  }
  return supabaseProjects.uploadProjectFile(projectId, fileName, buffer, mimeType);
}

export async function deleteProject(id: string): Promise<Project | null> {
  const existing = await getProject(id);
  if (!existing) {
    return null;
  }

  if (isSupabaseConfigured()) {
    if (existing.storagePath) {
      try {
        await supabaseProjects.deleteProjectFile(existing.storagePath);
      } catch (error) {
        console.error('Failed to delete storage file:', error);
      }
    }
    await supabaseProjects.deleteProjectById(id);
  } else {
    const projects = readLocalProjects().filter((p) => p.id !== id);
    writeLocalProjects(projects);
  }

  return existing;
}

export async function getSignedProjectFileUrl(storagePath: string): Promise<string> {
  return supabaseProjects.getSignedFileUrl(storagePath);
}

export { isSupabaseConfigured };
