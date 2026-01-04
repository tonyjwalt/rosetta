import React from 'react';
import { extractElementData } from '../../utils/processor.js';

const TableShowcase = () => {
  const handleExtract = (elementId) => {
    const element = document.getElementById(elementId);
    if (element) {
      const data = extractElementData(element);
      console.log(`Extracted data for ${elementId}:`, data);
      // Copy to clipboard for easy testing
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      alert('Table data copied to clipboard! Paste it into the Figma plugin.');
    }
  };
  return (
    <div className="showcase-container" id="table-showcase">
      <h2>Table Showcase</h2>
      <p>Testing table semantics, grid-like layouts, and accessibility features</p>

      {/* Simple Data Table */}
      <section className="showcase-section" id="simple-table-section">
        <h3>Simple Data Table</h3>
        <table className="data-table">
          <caption>Employee Information</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Department</th>
              <th scope="col">Salary</th>
              <th scope="col">Start Date</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>John Smith</td>
              <td>Engineering</td>
              <td>$75,000</td>
              <td>2023-01-15</td>
            </tr>
            <tr>
              <td>Sarah Johnson</td>
              <td>Marketing</td>
              <td>$65,000</td>
              <td>2023-03-22</td>
            </tr>
            <tr>
              <td>Mike Davis</td>
              <td>Sales</td>
              <td>$70,000</td>
              <td>2023-02-10</td>
            </tr>
          </tbody>
        </table>
        <button 
          className="extract-btn"
          onClick={() => handleExtract('simple-table-section')}
        >
          Extract Section
        </button>
      </section>

      {/* Striped Table */}
      <section className="showcase-section" id="striped-table-section">
        <h3>Striped Table with Footer</h3>
        <table className="striped-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Quantity</th>
              <th scope="col">Price</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Laptop</td>
              <td>2</td>
              <td>$999.99</td>
              <td>$1,999.98</td>
            </tr>
            <tr>
              <td>Mouse</td>
              <td>5</td>
              <td>$29.99</td>
              <td>$149.95</td>
            </tr>
            <tr>
              <td>Keyboard</td>
              <td>3</td>
              <td>$79.99</td>
              <td>$239.97</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan="3">Grand Total</th>
              <td><strong>$2,389.90</strong></td>
            </tr>
          </tfoot>
        </table>
        <button 
          className="extract-btn"
          onClick={() => handleExtract('striped-table-section')}
        >
          Extract Section
        </button>
      </section>

      {/* Complex Table with Merged Cells */}
      <section className="showcase-section" id="complex-table-section">
        <h3>Complex Table (Colspan/Rowspan)</h3>
        <table className="complex-table">
          <caption>Quarterly Sales Report</caption>
          <thead>
            <tr>
              <th scope="col">Region</th>
              <th scope="colgroup" colSpan="2">Q1 2024</th>
              <th scope="colgroup" colSpan="2">Q2 2024</th>
            </tr>
            <tr>
              <th scope="col"></th>
              <th scope="col">Sales</th>
              <th scope="col">Growth</th>
              <th scope="col">Sales</th>
              <th scope="col">Growth</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">North America</th>
              <td>$2.5M</td>
              <td>+12%</td>
              <td>$2.8M</td>
              <td>+15%</td>
            </tr>
            <tr>
              <th scope="row">Europe</th>
              <td>$1.8M</td>
              <td>+8%</td>
              <td>$2.1M</td>
              <td>+18%</td>
            </tr>
            <tr>
              <th scope="row">Asia Pacific</th>
              <td>$3.2M</td>
              <td>+25%</td>
              <td>$3.9M</td>
              <td>+22%</td>
            </tr>
          </tbody>
        </table>
        <button 
          className="extract-btn"
          onClick={() => handleExtract('complex-table-section')}
        >
          Extract Section
        </button>
      </section>

      {/* Accessible Table with ARIA */}
      <section className="showcase-section" id="accessible-table-section">
        <h3>Accessible Table with ARIA</h3>
        <table 
          className="accessible-table"
          role="table"
          aria-label="Student grades by subject"
          aria-describedby="table-description"
        >
          <caption id="table-description">
            Final grades for Computer Science students in Fall 2024 semester
          </caption>
          <thead>
            <tr role="row">
              <th scope="col" role="columnheader" aria-sort="none">Student Name</th>
              <th scope="col" role="columnheader" aria-sort="none">Mathematics</th>
              <th scope="col" role="columnheader" aria-sort="none">Physics</th>
              <th scope="col" role="columnheader" aria-sort="none">Programming</th>
              <th scope="col" role="columnheader" aria-sort="none">GPA</th>
            </tr>
          </thead>
          <tbody>
            <tr role="row">
              <th scope="row" role="rowheader">Alice Cooper</th>
              <td role="cell">A</td>
              <td role="cell">B+</td>
              <td role="cell">A-</td>
              <td role="cell">3.7</td>
            </tr>
            <tr role="row">
              <th scope="row" role="rowheader">Bob Wilson</th>
              <td role="cell">B</td>
              <td role="cell">A</td>
              <td role="cell">A</td>
              <td role="cell">3.8</td>
            </tr>
            <tr role="row">
              <th scope="row" role="rowheader">Carol Martinez</th>
              <td role="cell">A+</td>
              <td role="cell">A</td>
              <td role="cell">A+</td>
              <td role="cell">4.0</td>
            </tr>
          </tbody>
        </table>
        <button 
          className="extract-btn"
          onClick={() => handleExtract('accessible-table-section')}
        >
          Extract Section
        </button>
      </section>

      {/* Responsive Table */}
      <section className="showcase-section" id="responsive-table-section">
        <h3>Responsive Table Layout</h3>
        <div className="table-container">
          <table className="responsive-table">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Basic Plan</th>
                <th scope="col">Pro Plan</th>
                <th scope="col">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Storage</th>
                <td>10 GB</td>
                <td>100 GB</td>
                <td>Unlimited</td>
              </tr>
              <tr>
                <th scope="row">Users</th>
                <td>1</td>
                <td>10</td>
                <td>Unlimited</td>
              </tr>
              <tr>
                <th scope="row">Support</th>
                <td>Email</td>
                <td>Email + Chat</td>
                <td>24/7 Phone</td>
              </tr>
              <tr>
                <th scope="row">Price/month</th>
                <td><strong>$9</strong></td>
                <td><strong>$29</strong></td>
                <td><strong>$99</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <button 
          className="extract-btn"
          onClick={() => handleExtract('responsive-table-section')}
        >
          Extract Section
        </button>
      </section>

      {/* Extract All Tables */}
      <section className="showcase-section">
        <button 
          className="extract-btn extract-all"
          onClick={() => handleExtract('table-showcase')}
        >
          Extract All Tables
        </button>
      </section>
    </div>
  );
};

export default TableShowcase;