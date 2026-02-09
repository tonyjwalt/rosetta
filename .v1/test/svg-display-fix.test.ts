import { preprocessData } from '../src/preprocessor';
import { NodeData } from '../src/types';

describe('SVG Display Fix - Node-88 Regression Prevention', () => {
  it('should capture SVG as inline-block display type', () => {
    const svgData: NodeData = {
      type: 'SVG',
      display: 'inline-block',
      width: 100,
      height: 100,
      children: []
    };

    const result = preprocessData(svgData);
    expect(result.display).toBe('inline-block');
  });

  it('should handle SVG in centered container (Node-88 scenario)', () => {
    const containerWithSvg: NodeData = {
      type: 'DIV',
      display: 'block',
      textAlign: 'center',
      width: 300,
      height: 200,
      children: [{
        type: 'SVG',
        display: 'inline-block',
        width: 100,
        height: 100,
        children: []
      }]
    };

    const result = preprocessData(containerWithSvg);
    const svg = result.children![0];

    expect(result.textAlignFigma).toBe('CENTER');
    expect(svg.display).toBe('inline-block');
    expect(svg.figmaLayoutSizingHorizontal).toBe('HUG');
  });

  it('should allow SVG display override to block', () => {
    const svgWithBlockDisplay: NodeData = {
      type: 'SVG',
      display: 'block',
      width: 100,
      height: 100,
      children: []
    };

    const result = preprocessData(svgWithBlockDisplay);
    expect(result.display).toBe('block');
  });
});