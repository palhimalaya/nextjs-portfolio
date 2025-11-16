'use client';

import { Suspense } from 'react';
import ArticleEditorContent from './editor-content';

export default function ArticleEditorPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ArticleEditorContent />
    </Suspense>
  );
}
