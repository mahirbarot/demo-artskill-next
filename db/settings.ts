/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getSupabaseAdmin } from './supabase';

export interface AppSettings {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  businessHours: string;
}

interface SettingsRow {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  business_hours: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  businessName: 'Has Art Skill Creative Agency',
  businessEmail: 'contact@hasartskill.com',
  businessPhone: '+1 (555) 019-2831',
  businessAddress: '128 Creative Parkway, Suite 400, San Francisco, CA 94103',
  businessHours: 'Mon - Fri: 8:00 AM - 6:00 PM (EST)',
};

function rowToSettings(row: SettingsRow): AppSettings {
  return {
    businessName: row.business_name,
    businessEmail: row.business_email,
    businessPhone: row.business_phone,
    businessAddress: row.business_address,
    businessHours: row.business_hours,
  };
}

function settingsToRow(settings: AppSettings): Record<string, unknown> {
  return {
    id: 1,
    business_name: settings.businessName,
    business_email: settings.businessEmail,
    business_phone: settings.businessPhone,
    business_address: settings.businessAddress,
    business_hours: settings.businessHours,
  };
}

export async function fetchSettings(): Promise<AppSettings> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from('app_settings').select('*').eq('id', 1).maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch settings: ${error.message}`);
  }

  if (!data) {
    await updateSettings(DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  }

  return rowToSettings(data as SettingsRow);
}

export async function updateSettings(settings: AppSettings): Promise<AppSettings> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('app_settings')
    .upsert(settingsToRow(settings))
    .select('business_name, business_email, business_phone, business_address, business_hours')
    .single();

  if (error) {
    throw new Error(`Failed to update settings: ${error.message}`);
  }

  return rowToSettings(data as SettingsRow);
}
