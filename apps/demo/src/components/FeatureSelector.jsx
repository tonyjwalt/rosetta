import React, { useState } from 'react';
import { FEATURE_SETS } from '../config/feature-sets';
import { ACTIVE_FEATURE_SET } from '../config/current-config';

function FeatureSelector({ onFeatureSetChange }) {
  const [selectedFeatureSet, setSelectedFeatureSet] = useState(ACTIVE_FEATURE_SET);

  const handleChange = (event) => {
    const newFeatureSet = event.target.value;
    setSelectedFeatureSet(newFeatureSet);
    onFeatureSetChange(newFeatureSet);
  };

  return (
    <div className="feature-selector">
      <label htmlFor="feature-set-select">Feature Set: </label>
      <select 
        id="feature-set-select" 
        value={selectedFeatureSet} 
        onChange={handleChange}
      >
        {Object.entries(FEATURE_SETS).map(([key, featureSet]) => (
          <option key={key} value={key}>
            {featureSet.name}
          </option>
        ))}
      </select>
      <p className="feature-description">
        {FEATURE_SETS[selectedFeatureSet]?.description}
      </p>
    </div>
  );
}

export default FeatureSelector;