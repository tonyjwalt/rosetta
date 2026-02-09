import { NodeData, BoxModel } from './types';

// Browser default stylesheet mapping based on CSS user agent stylesheets
const HTML_DEFAULTS: Record<string, Partial<NodeData>> = {
  // Heading elements (font-size in pixels, margins in em converted to pixels)
  'h1': {
    fontSize: 32, // 2em
    fontWeight: 'bold',
    display: 'block',
    margin: { top: 21.44, bottom: 21.44, left: 0, right: 0 } // 0.67em
  },
  'h2': {
    fontSize: 24, // 1.5em
    fontWeight: 'bold',
    display: 'block',
    margin: { top: 19.92, bottom: 19.92, left: 0, right: 0 } // 0.83em
  },
  'h3': {
    fontSize: 18.72, // 1.17em
    fontWeight: 'bold',
    display: 'block',
    margin: { top: 16, bottom: 16, left: 0, right: 0 } // 1em
  },
  'h4': {
    fontSize: 16, // 1em
    fontWeight: 'bold',
    display: 'block',
    margin: { top: 21.28, bottom: 21.28, left: 0, right: 0 } // 1.33em
  },
  'h5': {
    fontSize: 13.28, // 0.83em
    fontWeight: 'bold',
    display: 'block',
    margin: { top: 22.4, bottom: 22.4, left: 0, right: 0 } // 1.67em
  },
  'h6': {
    fontSize: 10.72, // 0.67em
    fontWeight: 'bold',
    display: 'block',
    margin: { top: 21.44, bottom: 21.44, left: 0, right: 0 } // 2.33em
  },

  // Content elements
  'p': {
    display: 'block',
    margin: { top: 16, bottom: 16, left: 0, right: 0 } // 1em
  },
  'blockquote': {
    display: 'block',
    margin: { top: 16, bottom: 16, left: 40, right: 40 } // 1em top/bottom, 40px left/right
  },
  'pre': {
    display: 'block',
    fontFamily: 'monospace',
    margin: { top: 16, bottom: 16, left: 0, right: 0 }
  },

  // List elements
  'ul': {
    display: 'block',
    margin: { top: 16, bottom: 16, left: 0, right: 0 },
    padding: { top: 0, bottom: 0, left: 40, right: 0 }
  },
  'ol': {
    display: 'block',
    margin: { top: 16, bottom: 16, left: 0, right: 0 },
    padding: { top: 0, bottom: 0, left: 40, right: 0 }
  },
  'li': {
    display: 'list-item'
  },

  // Form elements
  'button': {
    display: 'inline-block',
    padding: { top: 2, bottom: 2, left: 6, right: 6 },
    borderWidth: 2
  },
  'input': {
    display: 'inline-block',
    padding: { top: 1, bottom: 1, left: 2, right: 2 },
    borderWidth: 2
  },
  'textarea': {
    display: 'inline-block',
    fontFamily: 'monospace',
    padding: { top: 2, bottom: 2, left: 2, right: 2 },
    borderWidth: 2
  },
  'select': {
    display: 'inline-block',
    padding: { top: 1, bottom: 1, left: 2, right: 2 },
    borderWidth: 2
  },
  'form': {
    display: 'block'
  },
  'label': {
    display: 'inline'
  },

  // Inline elements
  'strong': {
    display: 'inline',
    fontWeight: 'bold'
  },
  'b': {
    display: 'inline',
    fontWeight: 'bold'
  },
  'em': {
    display: 'inline',
    fontStyle: 'italic'
  },
  'i': {
    display: 'inline',
    fontStyle: 'italic'
  },
  'code': {
    display: 'inline',
    fontFamily: 'monospace'
  },
  'span': {
    display: 'inline'
  },
  'a': {
    display: 'inline',
    color: '#0000EE',
    textDecoration: 'underline'
  },

  // Generic elements
  'div': {
    display: 'block'
  },

  // Media elements
  'img': {
    display: 'inline'
  },
  'video': {
    display: 'inline'
  },
  'audio': {
    display: 'inline'
  },
  'canvas': {
    display: 'inline-block'
  },
  'svg': {
    display: 'inline'
  }
};

export function getElementDefaults(tagName: string): Partial<NodeData> {
  const normalizedTag = tagName.toLowerCase();
  return HTML_DEFAULTS[normalizedTag] || {};
}