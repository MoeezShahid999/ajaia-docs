'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { documentsApi, DocumentItem } from '@/lib/api/documents';
import { ApiError } from '@/lib/api/client';
import TipTapEditor from './tiptap-editor';

interface DocumentEditorPageProps {
  documentId: string;
}

type SaveStatus = 'saved' | 'saving' | 'failed';

export default function DocumentEditorPage({ documentId }: DocumentEditorPageProps) {
  const router = useRouter();
  const { user, token, isLoading: isAuthLoading, logout } = useAuth();
  
  const [document, setDocument] = useState<DocumentItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  
  // Editor state
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<any>(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  
  // Refs for autosave
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedContentRef = useRef<string>('');
  const lastSavedTitleRef = useRef<string>('');
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login');
    }
  }, [user, isAuthLoading, router]);

  useEffect(() => {
    if (user && token) {
      fetchDocument();
    }
  }, [user, token, documentId]);

  const fetchDocument = async () => {
    if (!token) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const doc = await documentsApi.getDocument(documentId, token);
      setDocument(doc);
      setTitle(doc.title);
      setContent(doc.content);
      
      // Store initial values for comparison
      lastSavedTitleRef.current = doc.title;
      lastSavedContentRef.current = JSON.stringify(doc.content);
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.statusCode === 404) {
        setError('Document not found or you don\'t have access to it.');
      } else if (apiError.statusCode === 401) {
        setError('Your session has expired. Please log in again.');
        setTimeout(() => {
          logout();
          router.push('/login');
        }, 2000);
      } else {
        setError('Failed to load document. Please try again.');
      }
      console.error('Error fetching document:', apiError);
    } finally {
      setIsLoading(false);
    }
  };

  const saveDocument = useCallback(async (newTitle: string, newContent: any) => {
    if (!token || isSavingRef.current) return;

    // Check if anything actually changed
    const contentStr = JSON.stringify(newContent);
    const titleChanged = newTitle !== lastSavedTitleRef.current;
    const contentChanged = contentStr !== lastSavedContentRef.current;

    if (!titleChanged && !contentChanged) {
      return;
    }

    isSavingRef.current = true;
    setSaveStatus('saving');

    try {
      const updateData: { title?: string; content?: any } = {};
      
      if (titleChanged) {
        updateData.title = newTitle;
      }
      if (contentChanged) {
        updateData.content = newContent;
      }

      await documentsApi.updateDocument(documentId, updateData, token);
      
      // Update last saved values
      lastSavedTitleRef.current = newTitle;
      lastSavedContentRef.current = contentStr;
      
      setSaveStatus('saved');
    } catch (err) {
      const apiError = err as ApiError;
      console.error('Error saving document:', apiError);
      
      if (apiError.statusCode === 401) {
        setError('Your session has expired. Please log in again.');
        setTimeout(() => {
          logout();
          router.push('/login');
        }, 2000);
      } else {
        setSaveStatus('failed');
      }
    } finally {
      isSavingRef.current = false;
    }
  }, [token, documentId, logout, router]);

  const scheduleAutoSave = useCallback((newTitle: string, newContent: any) => {
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Schedule new save after 1 second of inactivity
    saveTimeoutRef.current = setTimeout(() => {
      saveDocument(newTitle, newContent);
    }, 1000);
  }, [saveDocument]);

  const handleContentChange = useCallback((newContent: any) => {
    setContent(newContent);
    scheduleAutoSave(title, newContent);
  }, [title, scheduleAutoSave]);

  const handleTitleChange = useCallback((newTitle: string) => {
    setTitle(newTitle);
    scheduleAutoSave(newTitle, content);
  }, [content, scheduleAutoSave]);

  const handleTitleBlur = () => {
    setIsEditingTitle(false);
    
    // Validate title
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      // Revert to last saved title if empty
      setTitle(lastSavedTitleRef.current);
      return;
    }
    
    // Update title if changed
    if (trimmedTitle !== title) {
      setTitle(trimmedTitle);
      scheduleAutoSave(trimmedTitle, content);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      setTitle(lastSavedTitleRef.current);
      setIsEditingTitle(false);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Show user dropdown menu
  const [showUserMenu, setShowUserMenu] = useState(false);

  if (isAuthLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <svg
            className="w-16 h-16 mx-auto text-red-400 dark:text-red-600 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
            {error}
          </h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4 flex-1">
              <button
                onClick={() => router.push('/dashboard')}
                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="Back to Dashboard"
              >
                <svg
                  className="w-5 h-5 text-zinc-600 dark:text-zinc-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              
              <div className="flex items-center gap-3 flex-1">
                <span className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  DocSpace
                </span>
                <span className="text-zinc-400">/</span>
                
                {/* Editable Title */}
                {isEditingTitle ? (
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    onBlur={handleTitleBlur}
                    onKeyDown={handleTitleKeyDown}
                    className="text-lg font-medium text-zinc-900 dark:text-zinc-100 bg-transparent border-b-2 border-blue-600 focus:outline-none max-w-md"
                    autoFocus
                  />
                ) : (
                  <button
                    onClick={() => setIsEditingTitle(true)}
                    className="text-lg font-medium text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title="Click to edit title"
                  >
                    {title}
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Save Status */}
              <div className="flex items-center gap-2 text-sm">
                {saveStatus === 'saving' && (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-zinc-600 dark:text-zinc-400">Saving...</span>
                  </>
                )}
                {saveStatus === 'saved' && (
                  <>
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-zinc-600 dark:text-zinc-400">Saved</span>
                  </>
                )}
                {saveStatus === 'failed' && (
                  <>
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-red-600 dark:text-red-400">Failed to save</span>
                  </>
                )}
              </div>
              
              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                  title={user.name}
                >
                  {user.name.charAt(0).toUpperCase()}
                </button>
                
                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-800 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 z-20">
                      <div className="p-3 border-b border-zinc-200 dark:border-zinc-700">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {user.name}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {user.email}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          logout();
                          router.push('/login');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {content && <TipTapEditor content={content} onChange={handleContentChange} />}
      </main>
    </div>
  );
}
