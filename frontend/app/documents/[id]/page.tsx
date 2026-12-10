import DocumentEditorPage from '@/components/document-editor-page';

// Allow blocking route since we need runtime auth context
export const instant = false;

export default async function DocumentEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DocumentEditorPage documentId={id} />;
}
