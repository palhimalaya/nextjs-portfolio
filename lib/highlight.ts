import { common, createLowlight } from 'lowlight';
import { load } from 'cheerio';

const lowlight = createLowlight(common);

/**
 * Apply syntax highlighting to code blocks in HTML
 * This processes the HTML and adds hljs-* classes for syntax highlighting
 */
export function highlightCodeBlocks(html: string): string {
  const $ = load(html);
  
  $('pre code').each((_index: number, element: any) => {
    const $code = $(element);
    const text = $code.text();
    
    // Get the language from data-language attribute or class
    const language = $code.attr('data-language') || 
                     $code.attr('class')?.replace('language-', '') || 
                     'plaintext';
    
    try {
      // Generate highlighted HTML using lowlight
      const result = lowlight.highlight(language, text, { prefix: 'hljs-' });
      
      // Convert the AST to HTML
      const highlightedHtml = astToHtml(result.children as any);
      
      // Replace the code content with highlighted version
      $code.html(highlightedHtml);
      $code.addClass('hljs');
      
      // Add language class if not present
      if (!$code.hasClass(`language-${language}`)) {
        $code.addClass(`language-${language}`);
      }
    } catch (error) {
      // If language is not supported, just add hljs class
      console.warn(`Language "${language}" not supported for syntax highlighting`);
      $code.addClass('hljs');
    }
  });
  
  return $.html();
}

/**
 * Convert lowlight AST nodes to HTML string
 */
function astToHtml(nodes: any[]): string {
  return nodes.map((node: any) => {
    if (node.type === 'text') {
      return node.value;
    }
    
    if (node.type === 'element') {
      const className = node.properties?.className?.join(' ') || '';
      const children = node.children ? astToHtml(node.children) : '';
      return `<span class="${className}">${children}</span>`;
    }
    
    return '';
  }).join('');
}
