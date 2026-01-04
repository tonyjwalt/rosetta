import TableDemo from '../components/display-types/TableDemo';
import ListDemo from '../components/display-types/ListDemo';
import TableGroupDemo from '../components/display-types/TableGroupDemo';
import InlineTableDemo from '../components/display-types/InlineTableDemo';

export const COMPONENT_REGISTRY = {
  TableDemo,
  ListDemo,
  TableGroupDemo,
  InlineTableDemo
};

// Helper function for TestRunner
export function getComponentRegistry() {
  return {
    getComponent: (name) => COMPONENT_REGISTRY[name],
    getComponentsForFeatureSet: (featureSetId) => {
      // For Phase 1A, return all components
      return Object.keys(COMPONENT_REGISTRY);
    }
  };
}