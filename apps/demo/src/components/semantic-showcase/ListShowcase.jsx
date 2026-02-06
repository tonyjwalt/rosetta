import React from 'react';
import { extractElementData } from '../../utils/processor.js';

const ListShowcase = () => {
  const handleExtract = (elementId) => {
    const element = document.getElementById(elementId);
    if (element) {
      const data = extractElementData(element);
      console.log(`Extracted data for ${elementId}:`, data);
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      alert('List data copied to clipboard! Paste it into the Figma plugin.');
    }
  };

  return (
    <div className="showcase-container">
      <h2>List Components Showcase</h2>
      <p>Testing semantic list recognition, default styling, and layout modes.</p>

      {/* Unordered Lists */}
      <section className="showcase-section" id="unordered-lists-section">
        <h3>Unordered Lists</h3>
        <div id="unordered-lists">
          <ul className="list-basic">
            <li>First item</li>
            <li>Second item</li>
            <li>Third item</li>
          </ul>
          <ul className="list-custom-bullets">
            <li>Custom bullet item 1</li>
            <li>Custom bullet item 2</li>
            <li>Custom bullet item 3</li>
          </ul>
        </div>
        <button onClick={() => handleExtract('unordered-lists-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Ordered Lists */}
      <section className="showcase-section" id="ordered-lists-section">
        <h3>Ordered Lists</h3>
        <div id="ordered-lists">
          <ol className="list-decimal">
            <li>First numbered item</li>
            <li>Second numbered item</li>
            <li>Third numbered item</li>
          </ol>
          <ol className="list-roman" type="I">
            <li>Roman numeral item I</li>
            <li>Roman numeral item II</li>
            <li>Roman numeral item III</li>
          </ol>
          <ol className="list-alpha" type="a">
            <li>Alpha item a</li>
            <li>Alpha item b</li>
            <li>Alpha item c</li>
          </ol>
        </div>
        <button onClick={() => handleExtract('ordered-lists-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Definition Lists */}
      <section className="showcase-section" id="definition-lists-section">
        <h3>Definition Lists</h3>
        <div id="definition-lists">
          <dl className="definition-list">
            <dt>HTML</dt>
            <dd>HyperText Markup Language</dd>
            <dt>CSS</dt>
            <dd>Cascading Style Sheets</dd>
            <dt>JavaScript</dt>
            <dd>Programming language for web interactivity</dd>
          </dl>
        </div>
        <button onClick={() => handleExtract('definition-lists-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Navigation Lists */}
      <section className="showcase-section" id="navigation-lists-section">
        <h3>Navigation Lists</h3>
        <div id="navigation-lists">
          <nav>
            <ul className="nav-horizontal">
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
          <nav>
            <ul className="nav-vertical">
              <li><a href="#dashboard">Dashboard</a></li>
              <li><a href="#profile">Profile</a></li>
              <li><a href="#settings">Settings</a></li>
            </ul>
          </nav>
        </div>
        <button onClick={() => handleExtract('navigation-lists-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Nested Lists */}
      <section className="showcase-section" id="nested-lists-section">
        <h3>Nested Lists</h3>
        <div id="nested-lists">
          <ul className="list-nested">
            <li>
              Frontend Technologies
              <ul>
                <li>HTML</li>
                <li>CSS</li>
                <li>
                  JavaScript Frameworks
                  <ul>
                    <li>React</li>
                    <li>Vue</li>
                    <li>Angular</li>
                  </ul>
                </li>
              </ul>
            </li>
            <li>
              Backend Technologies
              <ul>
                <li>Node.js</li>
                <li>Python</li>
                <li>Java</li>
              </ul>
            </li>
          </ul>
        </div>
        <button onClick={() => handleExtract('nested-lists-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* List with ARIA */}
      <section className="showcase-section" id="accessible-lists-section">
        <h3>Accessible Lists</h3>
        <div id="accessible-lists">
          <ul className="list-accessible" role="list" aria-label="Task list">
            <li role="listitem" aria-describedby="task-1-desc">
              Complete project documentation
              <span id="task-1-desc" className="sr-only">High priority task</span>
            </li>
            <li role="listitem" aria-describedby="task-2-desc">
              Review code changes
              <span id="task-2-desc" className="sr-only">Medium priority task</span>
            </li>
            <li role="listitem" aria-describedby="task-3-desc">
              Update dependencies
              <span id="task-3-desc" className="sr-only">Low priority task</span>
            </li>
          </ul>
        </div>
        <button onClick={() => handleExtract('accessible-lists-section')} className="extract-btn">
          Extract Section
        </button>
      </section>
    </div>
  );
};

export default ListShowcase;