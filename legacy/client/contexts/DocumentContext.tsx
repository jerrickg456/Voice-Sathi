import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export type DocumentType = 
  | 'aadhaar' 
  | 'pan' 
  | 'voter-id' 
  | 'driving-license' 
  | 'passport'
  | 'bank-statement'
  | 'income-certificate'
  | 'caste-certificate'
  | 'residence-proof'
  | 'photo'
  | 'other';

export interface UserDocument {
  id: string;
  name: string;
  type: DocumentType;
  fileName: string;
  uploadedAt: string;
  expiryDate?: string;
  verified: boolean;
  size: number;
  mimeType: string;
  notes?: string;
}

interface DocumentContextType {
  documents: UserDocument[];
  addDocument: (doc: Omit<UserDocument, 'id' | 'uploadedAt' | 'verified'>) => UserDocument;
  removeDocument: (id: string) => void;
  getDocumentsByType: (type: DocumentType) => UserDocument[];
  getDocumentCount: () => number;
  updateDocument: (id: string, updates: Partial<UserDocument>) => void;
  hasRequiredDocuments: (requiredTypes: DocumentType[]) => { hasAll: boolean; missing: DocumentType[] };
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<UserDocument[]>([]);

  // Load documents when user changes
  useEffect(() => {
    if (user) {
      const storedDocuments = localStorage.getItem(`voicesathi_documents_${user.id}`);
      if (storedDocuments) {
        try {
          setDocuments(JSON.parse(storedDocuments));
        } catch (error) {
          setDocuments([]);
        }
      }
    } else {
      setDocuments([]);
    }
  }, [user]);

  // Save documents when they change
  useEffect(() => {
    if (user && documents.length >= 0) {
      localStorage.setItem(`voicesathi_documents_${user.id}`, JSON.stringify(documents));
    }
  }, [documents, user]);

  const addDocument = (doc: Omit<UserDocument, 'id' | 'uploadedAt' | 'verified'>): UserDocument => {
    const newDocument: UserDocument = {
      ...doc,
      id: Date.now().toString(),
      uploadedAt: new Date().toISOString(),
      verified: false
    };

    setDocuments(prev => [...prev, newDocument]);
    return newDocument;
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  const getDocumentsByType = (type: DocumentType): UserDocument[] => {
    return documents.filter(doc => doc.type === type);
  };

  const getDocumentCount = () => documents.length;

  const updateDocument = (id: string, updates: Partial<UserDocument>) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === id ? { ...doc, ...updates } : doc
    ));
  };

  const hasRequiredDocuments = (requiredTypes: DocumentType[]): { hasAll: boolean; missing: DocumentType[] } => {
    const existingTypes = documents.map(d => d.type);
    const missing = requiredTypes.filter(type => !existingTypes.includes(type));
    return {
      hasAll: missing.length === 0,
      missing
    };
  };

  return (
    <DocumentContext.Provider value={{
      documents,
      addDocument,
      removeDocument,
      getDocumentsByType,
      getDocumentCount,
      updateDocument,
      hasRequiredDocuments
    }}>
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocuments() {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
}
