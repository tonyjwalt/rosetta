import React, { useState } from 'react';
import LayoutTestView from '../views/LayoutTestView';
import VisualTestView from '../views/VisualTestView';
import StructureTestView from '../views/StructureTestView';
import ButtonTestView from '../views/ButtonTestView';
import FormTestView from '../views/FormTestView';

const TestFixtureTabsView = () => {
  const [activeTab, setActiveTab] = useState('layout');

  const tabs = [
    { id: 'layout', label: '📐 Layout', component: LayoutTestView, color: '#2196f3' },
    { id: 'visual', label: '🎨 Visual', component: VisualTestView, color: '#ff9800' },
    { id: 'structure', label: '🏠 Structure', component: StructureTestView, color: '#4caf50' },
    { id: 'button', label: '🔘 Buttons', component: ButtonTestView, color: '#9c27b0' },
    { id: 'form', label: '📋 Forms', component: FormTestView, color: '#795548' }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div className="test-fixture-tabs">
      {/* Tab Navigation */}
      <div className="tab-nav" style={{
        display: 'flex',
        borderBottom: '2px solid #e0e0e0',
        marginBottom: '20px',
        backgroundColor: '#f8f9fa'
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '12px 24px',
              border: 'none',
              backgroundColor: activeTab === tab.id ? tab.color : 'transparent',
              color: activeTab === tab.id ? 'white' : '#666',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === tab.id ? 'bold' : 'normal',
              borderRadius: activeTab === tab.id ? '8px 8px 0 0' : '0',
              transition: 'all 0.2s ease',
              marginRight: '2px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {ActiveComponent && <ActiveComponent />}
      </div>
    </div>
  );
};

export default TestFixtureTabsView;