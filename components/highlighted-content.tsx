'use client';

import { useEffect, useRef } from 'react';
import { common, createLowlight } from 'lowlight';

const lowlight = createLowlight(common);

interface HighlightedContentProps {
  html: string;
  className?: string;
}

/**
 * Component that renders HTML content with syntax-highlighted code blocks
 */
export function HighlightedContent({ html, className }: HighlightedContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Find all code blocks and apply syntax highlighting
    const codeBlocks = containerRef.current.querySelectorAll('pre code');
    
    codeBlocks.forEach((codeElement) => {
      const code = codeElement as HTMLElement;
      const text = code.textContent || '';
      
      // Get language from data-language attribute or class
      const language = code.getAttribute('data-language') || 
                      code.className.replace('language-', '') ||
                      'plaintext';
      
      try {
        // Generate highlighted HTML using lowlight
        const result = lowlight.highlight(language, text, { prefix: 'hljs-' });
        
        // Convert AST to HTML and update the code element
        code.innerHTML = astToHtml(result.children);
        code.classList.add('hljs');
        
        // Add language class if not present
        if (!code.classList.contains(`language-${language}`)) {
          code.classList.add(`language-${language}`);
        }
      } catch (error) {
        // If language is not supported, just add hljs class
        console.warn(`Language "${language}" not supported for syntax highlighting`);
        code.classList.add('hljs');
      }
    });
  }, [html]);

  return (
    <div
      ref={containerRef}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Convert lowlight AST nodes to HTML string
 */
function astToHtml(nodes: any[]): string {
  return nodes.map((node: any) => {
    if (node.type === 'text') {
      // Escape HTML entities
      return node.value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
    
    if (node.type === 'element') {
      const className = node.properties?.className?.join(' ') || '';
      const children = node.children ? astToHtml(node.children) : '';
      return `<span class="${className}">${children}</span>`;
    }
    
    return '';
  }).join('');
}
