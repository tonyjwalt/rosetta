import React from 'react'

function ListDemo() {
  return (
    <section className="demo-section">
      <h2>List Item Display Type (Smart Fallbacks)</h2>
      
      <ul className="bullet-list">
        <li style={{ display: 'list-item' }}>Bullet item 1</li>
        <li style={{ display: 'list-item' }}>Bullet item 2</li>
        <li style={{ display: 'list-item' }}>Bullet item 3</li>
      </ul>
      
      <ol className="numbered-list">
        <li style={{ display: 'list-item' }}>Numbered item 1</li>
        <li style={{ display: 'list-item' }}>Numbered item 2</li>
        <li style={{ display: 'list-item' }}>Numbered item 3</li>
      </ol>
      
      <p><strong>Expected:</strong> Text prefixed with "• " for ul, "1. ", "2. ", "3. " for ol</p>
    </section>
  )
}

export default ListDemo