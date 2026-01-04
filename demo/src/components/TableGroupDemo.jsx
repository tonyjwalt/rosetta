import React from 'react'

function TableGroupDemo() {
  return (
    <section className="demo-section">
      <h2>Table Group Display Types (Block Fallbacks)</h2>
      
      <div className="table-header-group" style={{ display: 'table-header-group', backgroundColor: '#f0f0f0', padding: '10px' }}>
        Table Header Group
      </div>
      
      <div className="table-row-group" style={{ display: 'table-row-group', backgroundColor: '#f8f8f8', padding: '10px' }}>
        Table Row Group
      </div>
      
      <div className="table-footer-group" style={{ display: 'table-footer-group', backgroundColor: '#e0e0e0', padding: '10px' }}>
        Table Footer Group
      </div>
      
      <p><strong>Expected:</strong> Block layout with vertical stacking</p>
    </section>
  )
}

export default TableGroupDemo