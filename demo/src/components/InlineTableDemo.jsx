import React from 'react'

function InlineTableDemo() {
  return (
    <section className="demo-section">
      <h2>Inline Table Display Types (Inline Fallbacks)</h2>
      
      <div>
        <span>Before inline-table: </span>
        <div className="inline-table" style={{ display: 'inline-table', border: '1px solid #333', padding: '5px' }}>
          Inline Table
        </div>
        <span> After inline-table</span>
      </div>
      
      <div className="table-caption" style={{ display: 'table-caption', textAlign: 'center', fontWeight: 'bold', margin: '10px 0' }}>
        Table Caption (Centered)
      </div>
      
      <p><strong>Expected:</strong> inline-table uses inline-block layout, table-caption uses block + center alignment</p>
    </section>
  )
}

export default InlineTableDemo