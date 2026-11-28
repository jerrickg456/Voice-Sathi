import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export type ApplicationStatus = 'draft' | 'submitted' | 'under-review' | 'approved' | 'rejected' | 'pending-documents';

export interface Application {
  id: string;
  schemeId: string;
  schemeName: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  trackingId: string;
  documents: string[];
  notes?: string;
  estimatedProcessingDays?: number;
  nextSteps?: string[];
  rejectionReason?: string;
}

interface ApplicationContextType {
  applications: Application[];
  addApplication: (schemeId: string, schemeName: string) => Application;
  updateApplicationStatus: (id: string, status: ApplicationStatus, notes?: string) => void;
  addDocumentToApplication: (id: string, documentId: string) => void;
  getApplicationByScheme: (schemeId: string) => Application | undefined;
  getApplicationStats: () => {
    total: number;
    submitted: number;
    approved: number;
    rejected: number;
    pending: number;
  };
  deleteApplication: (id: string) => void;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

function generateTrackingId(): string {
  const prefix = 'VS';
  const year = new Date().getFullYear().toString().slice(-2);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${year}${random}`;
}

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);

  // Load applications when user changes
  useEffect(() => {
    if (user) {
      const storedApplications = localStorage.getItem(`voicesathi_applications_${user.id}`);
      if (storedApplications) {
        try {
          setApplications(JSON.parse(storedApplications));
        } catch (error) {
          setApplications([]);
        }
      }
    } else {
      setApplications([]);
    }
  }, [user]);

  // Save applications when they change
  useEffect(() => {
    if (user && applications.length >= 0) {
      localStorage.setItem(`voicesathi_applications_${user.id}`, JSON.stringify(applications));
    }
  }, [applications, user]);

  const addApplication = (schemeId: string, schemeName: string): Application => {
    const newApplication: Application = {
      id: Date.now().toString(),
      schemeId,
      schemeName,
      status: 'draft',
      appliedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      trackingId: generateTrackingId(),
      documents: [],
      estimatedProcessingDays: Math.floor(Math.random() * 30) + 15,
      nextSteps: [
        'Complete document upload',
        'Submit application',
        'Await verification'
      ]
    };

    setApplications(prev => [...prev, newApplication]);
    return newApplication;
  };

  const updateApplicationStatus = (id: string, status: ApplicationStatus, notes?: string) => {
    setApplications(prev => prev.map(app => {
      if (app.id === id) {
        const updated: Application = {
          ...app,
          status,
          updatedAt: new Date().toISOString(),
        };
        
        if (notes) {
          updated.notes = notes;
        }

        if (status === 'rejected' && notes) {
          updated.rejectionReason = notes;
        }

        // Update next steps based on status
        switch (status) {
          case 'submitted':
            updated.nextSteps = ['Await document verification', 'Track application status'];
            break;
          case 'under-review':
            updated.nextSteps = ['Documents being verified', 'Expected response in 7-10 days'];
            break;
          case 'approved':
            updated.nextSteps = ['Check bank account for benefits', 'Download approval certificate'];
            break;
          case 'rejected':
            updated.nextSteps = ['Review rejection reason', 'Reapply with correct documents'];
            break;
          case 'pending-documents':
            updated.nextSteps = ['Upload missing documents', 'Resubmit application'];
            break;
        }

        return updated;
      }
      return app;
    }));
  };

  const addDocumentToApplication = (id: string, documentId: string) => {
    setApplications(prev => prev.map(app => {
      if (app.id === id) {
        return {
          ...app,
          documents: [...app.documents, documentId],
          updatedAt: new Date().toISOString()
        };
      }
      return app;
    }));
  };

  const getApplicationByScheme = (schemeId: string): Application | undefined => {
    return applications.find(app => app.schemeId === schemeId);
  };

  const getApplicationStats = () => {
    return {
      total: applications.length,
      submitted: applications.filter(a => a.status === 'submitted').length,
      approved: applications.filter(a => a.status === 'approved').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      pending: applications.filter(a => ['under-review', 'pending-documents', 'draft'].includes(a.status)).length
    };
  };

  const deleteApplication = (id: string) => {
    setApplications(prev => prev.filter(app => app.id !== id));
  };

  return (
    <ApplicationContext.Provider value={{
      applications,
      addApplication,
      updateApplicationStatus,
      addDocumentToApplication,
      getApplicationByScheme,
      getApplicationStats,
      deleteApplication
    }}>
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error('useApplications must be used within an ApplicationProvider');
  }
  return context;
}
