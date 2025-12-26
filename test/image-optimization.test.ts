import { preprocessData } from '../src/preprocessor';
import { NodeData } from '../src/types';

describe('Image Optimization', () => {
  it('should convert IMG elements to image rectangles', () => {
    const input: NodeData = {
      type: 'IMG',
      width: 200,
      height: 150,
      imageData: {
        src: 'https://example.com/image.jpg',
        alt: 'Test image',
        naturalWidth: 800,
        naturalHeight: 600,
        loading: 'loaded'
      }
    };

    const result = preprocessData(input);
    
    expect(result.type).toBe('IMAGE_RECTANGLE');
    expect(result.imageSrc).toBe('https://example.com/image.jpg');
    expect(result.imageAlt).toBe('Test image');
    expect(result.imageData).toBeUndefined();
  });

  it('should extract background image URLs', () => {
    const input: NodeData = {
      type: 'DIV',
      backgroundImage: 'url("https://example.com/bg.png")',
      width: 300,
      height: 200
    };

    const result = preprocessData(input);
    
    expect(result.backgroundImageSrc).toBe('https://example.com/bg.png');
    expect(result.type).toBe('BACKGROUND_IMAGE');
  });

  it('should handle background images without quotes', () => {
    const input: NodeData = {
      type: 'DIV',
      backgroundImage: 'url(https://example.com/bg.jpg)',
      width: 300,
      height: 200
    };

    const result = preprocessData(input);
    
    expect(result.backgroundImageSrc).toBe('https://example.com/bg.jpg');
  });

  it('should convert SVG elements', () => {
    const input: NodeData = {
      type: 'SVG',
      width: 100,
      height: 100,
      svgData: {
        content: '<svg><circle cx="50" cy="50" r="40"/></svg>',
        viewBox: '0 0 100 100',
        width: 100,
        height: 100
      }
    };

    const result = preprocessData(input);
    
    expect(result.type).toBe('SVG_ELEMENT');
    expect(result.svgContent).toBe('<svg><circle cx="50" cy="50" r="40"/></svg>');
    expect(result.svgData).toBeUndefined();
  });

  it('should handle nodes without images', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Regular text content',
      backgroundColor: '#ffffff'
    };

    const result = preprocessData(input);
    
    expect(result.type).toBe('DIV');
    expect(result.imageSrc).toBeUndefined();
    expect(result.backgroundImageSrc).toBeUndefined();
  });

  it('should recursively process images in children', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 400,
      height: 300,
      children: [
        {
          type: 'IMG',
          width: 200,
          height: 150,
          imageData: {
            src: 'https://example.com/child.jpg',
            alt: 'Child image',
            naturalWidth: 400,
            naturalHeight: 300,
            loading: 'loaded'
          }
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(1);
    expect(result.children![0].type).toBe('IMAGE_RECTANGLE');
    expect(result.children![0].imageSrc).toBe('https://example.com/child.jpg');
  });
});