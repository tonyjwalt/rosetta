import TableDemo from '../components/display-types/TableDemo';
import ListDemo from '../components/display-types/ListDemo';
import TableGroupDemo from '../components/display-types/TableGroupDemo';
import InlineTableDemo from '../components/display-types/InlineTableDemo';
import ButtonShowcase from '../components/semantic-showcase/ButtonShowcase';
import FormShowcase from '../components/semantic-showcase/FormShowcase';
import ListShowcase from '../components/semantic-showcase/ListShowcase';
import FlexShowcase from '../components/semantic-showcase/FlexShowcase';
import TableShowcase from '../components/semantic-showcase/TableShowcase';

// Test Views for Snapshot Testing
import TestFixtureTabsView from '../components/TestFixtureTabsView';

export const COMPONENT_REGISTRY = {
  TableDemo,
  ListDemo,
  TableGroupDemo,
  InlineTableDemo,
  ButtonShowcase,
  FormShowcase,
  ListShowcase,
  FlexShowcase,
  TableShowcase,
  // Tabbed Test Views
  TestFixtureTabsView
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