export type CRMProvider = 'hubspot' | 'salesforce' | 'pipedrive';

export interface CRMContact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  customFields?: Record<string, any>;
}

export interface CRMDeal {
  id: string;
  name: string;
  value?: number;
  stage?: string;
  contactId: string;
  customFields?: Record<string, any>;
}

export interface CRMSyncResult {
  success: boolean;
  contactsCreated: number;
  contactsUpdated: number;
  dealsCreated: number;
  dealsUpdated: number;
  errors?: string[];
}
