'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { documentsApi, DocumentItem } from '@/lib/api/documents';
import { ApiError } from '@/lib/api/client';
import TipTapEditor from './tiptap-editor';
import ShareDialog from './share-dialog';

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
  
  // Permission state
  const [permission, setPermission] = useState<'owner' | 'viewer' | 'editor'>('owner');
  
  // Share dialog state
  const [showShareDialog, setShowShareDialog] = useState(false);
  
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
      setPermission(doc.permission || 'owner');
      
      // Store initial values for comparison
      lastSavedTitleRef.current = doc.title;
      lastSavedContentRef.current = JSON.stringify(doc.content);
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.statusCode === 404 || apiError.statusCode === 403) {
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

    // Viewers cannot save
    if (permission === 'viewer') {
      return;
    }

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
      
      // Only owner can update title
      if (titleChanged && permission === 'owner') {
        updateData.title = newTitle;
      }
      
      // Owner and editor can update content
      if (contentChanged) {
        updateData.content = newContent;
      }

      await documentsApi.updateDocument(documentId, updateData, token);
      
      // Update last saved values only for fields that were actually updated
      if (titleChanged && permission === 'owner') {
        lastSavedTitleRef.current = newTitle;
      }
      if (contentChanged) {
        lastSavedContentRef.current = contentStr;
      }
      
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
      } else if (apiError.statusCode === 403) {
        setError('You no longer have permission to edit this document.');
        setSaveStatus('failed');
        // Refresh document to get latest state
        setTimeout(() => fetchDocument(), 2000);
      } else {
        setSaveStatus('failed');
      }
    } finally {
      isSavingRef.current = false;
    }
  }, [token, documentId, permission, logout, router]);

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
    if (permission === 'viewer') return; // Viewers cannot edit
    
    setContent(newContent);
    scheduleAutoSave(title, newContent);
  }, [title, permission, scheduleAutoSave]);

  const handleTitleChange = useCallback((newTitle: string) => {
    if (permission !== 'owner') return; // Only owner can change title
    
    setTitle(newTitle);
    scheduleAutoSave(newTitle, content);
  }, [content, permission, scheduleAutoSave]);

  const handleTitleBlur = () => {
    setIsEditingTitle(false);
    
    if (permission !== 'owner') return;
    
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

  const isOwner = permission === 'owner';
  const canEdit = permission === 'owner' || permission === 'editor';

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
                
                {/* Editable Title - only for owner */}
                {isEditingTitle && isOwner ? (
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
                    onClick={() => isOwner && setIsEditingTitle(true)}
                    className={`text-lg font-medium text-zinc-900 dark:text-zinc-100 ${isOwner ? 'hover:text-blue-600 dark:hover:text-blue-400 transition-colors' : 'cursor-default'}`}
                    title={isOwner ? 'Click to edit title' : undefined}
                    disabled={!isOwner}
                  >
                    {title}
                  </button>
                )}
                
                {/* Permission Badge */}
                {!isOwner && (
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    permission === 'editor' 
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                  }`}>
                    {permission === 'editor' ? 'Editor' : 'Viewer'}
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Share Button - only for owner */}
              {isOwner && token && (
                <button
                  onClick={() => setShowShareDialog(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Share
                </button>
              )}
              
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
        {content && (
          <TipTapEditor 
            content={content} 
            onChange={handleContentChange}
            editable={canEdit}
          />
        )}
      </main>

      {/* Share Dialog */}
      {showShareDialog && token && (
        <ShareDialog
          documentId={documentId}
          token={token}
          onClose={() => setShowShareDialog(false)}
        />
      )}
    </div>
  );
}
