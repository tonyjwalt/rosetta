// Figma API Mocks for Demo Environment
// Provides minimal Figma API objects needed for dry-run mode

export const mockFigmaAPI = {
  // Mock figma global object
  figma: {
    createFrame: () => ({
      id: 'mock-frame-' + Math.random().toString(36).substr(2, 9),
      type: 'FRAME',
      name: 'Mock Frame',
      layoutMode: 'NONE',
      layoutSizingHorizontal: 'HUG',
      layoutSizingVertical: 'HUG',
      children: [],
      appendChild: function(child) {
        this.children.push(child);
      }
    }),
    
    createText: () => ({
      id: 'mock-text-' + Math.random().toString(36).substr(2, 9),
      type: 'TEXT',
      name: 'Mock Text',
      characters: '',
      fontSize: 16,
      fontName: { family: 'Inter', style: 'Regular' }
    }),
    
    currentPage: {
      appendChild: function(node) {
        console.log('Mock: Adding node to page:', node.name);
      }
    },
    
    loadFontAsync: async (fontName) => {
      console.log('Mock: Loading font:', fontName);
      return Promise.resolve();
    }
  }
};

// Install mocks in global scope for plugin modules
export function installFigmaMocks() {
  if (typeof window !== 'undefined' && !window.figma) {
    window.figma = mockFigmaAPI.figma;
    globalThis.figma = mockFigmaAPI.figma;
  }
}