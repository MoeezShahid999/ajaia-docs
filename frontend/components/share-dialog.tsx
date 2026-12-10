'use client';

import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { sharingApi, DocumentAccessItem } from '@/lib/api/sharing';
import { ApiError } from '@/lib/api/client';

interface ShareDialogProps {
  documentId: string;
  token: string;
  onClose: () => void;
}

export default function ShareDialog({ documentId, token, onClose }: ShareDialogProps) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'viewer' | 'editor'>('viewer');
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [shareSuccess, setShareSuccess] = useState('');
  
  const [accessList, setAccessList] = useState<DocumentAccessItem[]>([]);
  const [isLoadingAccess, setIsLoadingAccess] = useState(true);
  const [accessError, setAccessError] = useState('');
  
  const [deletingShareId, setDeletingShareId] = useState<string | null>(null);
  const [updatingShareId, setUpdatingShareId] = useState<string | null>(null);

  useEffect(() => {
    fetchAccessList();
  }, []);

  const fetchAccessList = async () => {
    setIsLoadingAccess(true);
    setAccessError('');
    
    try {
      const list = await sharingApi.getDocumentShares(documentId, token);
      setAccessList(list);
    } catch (err) {
      const apiError = err as ApiError;
      setAccessError('Failed to load access list');
      console.error('Error fetching access list:', apiError);
    } finally {
      setIsLoadingAccess(false);
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) return;
    
    setIsSharing(true);
    setShareError('');
    setShareSuccess('');
    
    try {
      await sharingApi.shareDocument(documentId, { email: email.trim(), permission }, token);
      setShareSuccess(`Successfully shared with ${email}`);
      setEmail('');
      setPermission('viewer');
      
      // Refresh access list
      await fetchAccessList();
      
      // Clear success message after 3 seconds
      setTimeout(() => setShareSuccess(''), 3000);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to share document';
      setShareError(errorMessage);
      console.error('Error sharing document:', err);
    } finally {
      setIsSharing(false);
    }
  };

  const handleUpdatePermission = async (shareId: string, newPermission: 'viewer' | 'editor') => {
    setUpdatingShareId(shareId);
    
    try {
      await sharingApi.updateSharePermission(documentId, shareId, newPermission, token);
      await fetchAccessList();
      toast.success('Permission updated successfully');
    } catch (err: any) {
      const apiError = err as ApiError;
      const errorMessage = Array.isArray(apiError.message) 
        ? apiError.message.join(', ') 
        : apiError.message || 'Failed to update permission';
      toast.error(errorMessage);
      console.error('Error updating permission:', err);
    } finally {
      setUpdatingShareId(null);
    }
  };

  const handleRevoke = async (shareId: string, userName: string) => {
    // Use a custom confirmation toast
    const confirmed = window.confirm(`Are you sure you want to revoke access for ${userName}?`);
    
    if (!confirmed) {
      return;
    }
    
    setDeletingShareId(shareId);
    
    try {
      await sharingApi.revokeAccess(documentId, shareId, token);
      await fetchAccessList();
      toast.success(`Access revoked for ${userName}`);
    } catch (err: any) {
      const apiError = err as ApiError;
      const errorMessage = Array.isArray(apiError.message) 
        ? apiError.message.join(', ') 
        : apiError.message || 'Failed to revoke access';
      toast.error(errorMessage);
      console.error('Error revoking access:', err);
    } finally {
      setDeletingShareId(null);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Share Document
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Share Form */}
          <form onSubmit={handleShare} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Share with
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@example.com"
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isSharing}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Permission
              </label>
              <select
                value={permission}
                onChange={(e) => setPermission(e.target.value as 'viewer' | 'editor')}
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isSharing}
              >
                <option value="viewer">Viewer - Can view only</option>
                <option value="editor">Editor - Can view and edit</option>
              </select>
            </div>

            {shareError && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-800 dark:text-red-400">
                {shareError}
              </div>
            )}

            {shareSuccess && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-800 dark:text-green-400">
                {shareSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={isSharing || !email.trim()}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSharing ? 'Sharing...' : 'Share'}
            </button>
          </form>

          {/* People with Access */}
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
              People with access
            </h3>

            {isLoadingAccess ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            ) : accessError ? (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-800 dark:text-red-400">
                {accessError}
              </div>
            ) : (
              <div className="space-y-2">
                {accessList.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 dark:border-zinc-800"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium flex-shrink-0">
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {item.name}
                        </div>
                        <div className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                          {item.email || 'Owner'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.permission === 'owner' ? (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium">
                          Owner
                        </span>
                      ) : (
                        <>
                          <select
                            value={item.permission}
                            onChange={(e) =>
                              handleUpdatePermission(item.id, e.target.value as 'viewer' | 'editor')
                            }
                            disabled={updatingShareId === item.id}
                            className="px-3 py-1 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-950 text-sm disabled:opacity-50"
                          >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                          </select>
                          <button
                            onClick={() => handleRevoke(item.id, item.name)}
                            disabled={deletingShareId === item.id}
                            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Remove access"
                          >
                            {deletingShareId === item.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </>
  );
}
