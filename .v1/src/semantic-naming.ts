import { NodeData } from './types';

const MAX_CONTENT_LENGTH = 80;

const ELEMENT_TYPE_NAMES: Record<string, string> = {
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  h4: 'Heading 4',
  h5: 'Heading 5',
  h6: 'Heading 6',
  nav: 'Navigation',
  article: 'Article',
  section: 'Section',
  aside: 'Aside',
  header: 'Header',
  footer: 'Footer',
  main: 'Main',
  button: 'Button',
  input: 'Input',
  form: 'Form',
  p: 'Paragraph',
  div: 'Div',
  span: 'Span',
  a: 'Link',
  img: 'Image',
  ul: 'List',
  ol: 'Ordered List',
  li: 'List Item',
  table: 'Table',
  tr: 'Table Row',
  td: 'Table Cell',
  th: 'Table Header'
};

function extractContent(nodeData: NodeData): string {
  // Priority order: aria-label, text, placeholder, alt, title
  if (nodeData['aria-label']) {
    return nodeData['aria-label'] as string;
  }
  if (nodeData.text) {
    return nodeData.text as string;
  }
  if (nodeData.placeholder) {
    return nodeData.placeholder as string;
  }
  if (nodeData.alt) {
    return nodeData.alt as string;
  }
  if (nodeData.title) {
    return nodeData.title as string;
  }
  return '';
}

function truncateContent(content: string): string {
  if (content.length <= MAX_CONTENT_LENGTH) {
    return content;
  }
  return content.substring(0, MAX_CONTENT_LENGTH - 3) + '...';
}

export function generateSemanticName(elementType: string, nodeData: NodeData): string {
  const typeName = ELEMENT_TYPE_NAMES[elementType] || elementType.charAt(0).toUpperCase() + elementType.slice(1);
  const content = extractContent(nodeData);
  
  if (!content) {
    return typeName;
  }
  
  const truncatedContent = truncateContent(content);
  return `${typeName}: ${truncatedContent}`;
}

export function handleDuplicateNames(names: string[]): string[] {
  if (names.length === 0) {
    return [];
  }
  
  const counts = new Map<string, number>();
  const result: string[] = [];
  
  for (const name of names) {
    const count = counts.get(name) || 0;
    counts.set(name, count + 1);
    
    if (count === 0) {
      result.push(name);
    } else {
      result.push(`${name} ${count + 1}`);
    }
  }
  
  return result;
}