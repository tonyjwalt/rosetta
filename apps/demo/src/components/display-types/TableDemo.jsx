import React from 'react'

function TableDemo() {
  return (
    <section className="demo-section">
      <h2>Table Display Types (Grey Box Placeholders)</h2>
      
      <div className="table-container" style={{ display: 'table', border: '2px solid #333' }}>
        <div className="table-row" style={{ display: 'table-row' }}>
          <div className="table-cell" style={{ display: 'table-cell', padding: '10px', border: '1px solid #666' }}>
            Cell 1
          </div>
          <div className="table-cell" style={{ display: 'table-cell', padding: '10px', border: '1px solid #666' }}>
            Cell 2
          </div>
        </div>
        <div className="table-row" style={{ display: 'table-row' }}>
          <div className="table-cell" style={{ display: 'table-cell', padding: '10px', border: '1px solid #666' }}>
            Cell 3
          </div>
          <div className="table-cell" style={{ display: 'table-cell', padding: '10px', border: '1px solid #666' }}>
            Cell 4
          </div>
        </div>
      </div>
      
      <p><strong>Expected:</strong> Grey box placeholders with "Unsupported: display: table" text</p>
    </section>
  )
}

export default TableDemo