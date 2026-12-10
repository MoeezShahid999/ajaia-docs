'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useState } from 'react';

interface TipTapEditorProps {
  content: any;
  onChange: (content: any) => void;
  editable?: boolean;
}

export default function TipTapEditor({ content, onChange, editable = true }: TipTapEditorProps) {
  // State to track active formatting for toolbar updates
  const [, setEditorState] = useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable default heading levels, we'll use specific ones
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      Placeholder.configure({
        placeholder: 'Start writing your document...',
      }),
    ],
    content: content || undefined, // Use undefined instead of null
    editable,
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON());
    },
    onSelectionUpdate: () => {
      // Force re-render when selection changes to update toolbar button states
      setEditorState(prev => prev + 1);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-zinc dark:prose-invert max-w-none focus:outline-none min-h-[500px] px-12 py-8',
        style: 'white-space: pre-wrap; word-wrap: break-word;',
      },
    },
  });

  // Update editor content when content prop changes (from external source)
  useEffect(() => {
    if (editor && content) {
      const editorContent = editor.getJSON();
      const newContent = content;
      
      // Deep comparison - only update if actually different
      if (JSON.stringify(editorContent) !== JSON.stringify(newContent)) {
        editor.commands.setContent(newContent);
      } else {
      }
    }
  }, [content, editor]);

  if (!editor) {
    return (
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 min-h-[500px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900">
      {/* Toolbar */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 p-2 flex flex-wrap gap-1 bg-zinc-50 dark:bg-zinc-900/50">
        {/* Bold */}
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            editor.isActive('bold') ? 'bg-zinc-200 dark:bg-zinc-700' : ''
          }`}
          title="Bold (Ctrl+B)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
          </svg>
        </button>

        {/* Italic */}
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            editor.isActive('italic') ? 'bg-zinc-200 dark:bg-zinc-700' : ''
          }`}
          title="Italic (Ctrl+I)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <line x1="19" y1="4" x2="10" y2="4" strokeWidth={2} />
            <line x1="14" y1="20" x2="5" y2="20" strokeWidth={2} />
            <line x1="15" y1="4" x2="9" y2="20" strokeWidth={2} />
          </svg>
        </button>

        {/* Underline */}
        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={!editor.can().chain().focus().toggleUnderline().run()}
          className={`p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            editor.isActive('underline') ? 'bg-zinc-200 dark:bg-zinc-700' : ''
          }`}
          title="Underline (Ctrl+U)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 3v7a6 6 0 0012 0V3M4 21h16" />
          </svg>
        </button>

        <div className="w-px h-6 bg-zinc-300 dark:bg-zinc-700 mx-1" />

        {/* Heading Dropdown */}
        <select
          onChange={(e) => {
            const level = e.target.value;
            if (level === 'paragraph') {
              editor.chain().focus().setParagraph().run();
            } else {
              editor.chain().focus().toggleHeading({ level: parseInt(level) as 1 | 2 | 3 }).run();
            }
          }}
          value={
            editor.isActive('heading', { level: 1 })
              ? '1'
              : editor.isActive('heading', { level: 2 })
              ? '2'
              : editor.isActive('heading', { level: 3 })
              ? '3'
              : 'paragraph'
          }
          className="px-3 py-1 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
          title="Text Style"
        >
          <option value="paragraph">Normal</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>

        <div className="w-px h-6 bg-zinc-300 dark:bg-zinc-700 mx-1" />

        {/* Bullet List */}
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors ${
            editor.isActive('bulletList') ? 'bg-zinc-200 dark:bg-zinc-700' : ''
          }`}
          title="Bullet List"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <line x1="9" y1="6" x2="20" y2="6" strokeWidth={2} strokeLinecap="round" />
            <line x1="9" y1="12" x2="20" y2="12" strokeWidth={2} strokeLinecap="round" />
            <line x1="9" y1="18" x2="20" y2="18" strokeWidth={2} strokeLinecap="round" />
            <circle cx="4" cy="6" r="1" fill="currentColor" />
            <circle cx="4" cy="12" r="1" fill="currentColor" />
            <circle cx="4" cy="18" r="1" fill="currentColor" />
          </svg>
        </button>

        {/* Numbered List */}
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors ${
            editor.isActive('orderedList') ? 'bg-zinc-200 dark:bg-zinc-700' : ''
          }`}
          title="Numbered List"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <line x1="10" y1="6" x2="21" y2="6" strokeWidth={2} strokeLinecap="round" />
            <line x1="10" y1="12" x2="21" y2="12" strokeWidth={2} strokeLinecap="round" />
            <line x1="10" y1="18" x2="21" y2="18" strokeWidth={2} strokeLinecap="round" />
            <text x="4" y="8" fontSize="10" fill="currentColor">1</text>
            <text x="4" y="14" fontSize="10" fill="currentColor">2</text>
            <text x="4" y="20" fontSize="10" fill="currentColor">3</text>
          </svg>
        </button>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} />
    </div>
  );
}
