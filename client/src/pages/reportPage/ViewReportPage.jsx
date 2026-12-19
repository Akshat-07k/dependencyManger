import React, { useState } from 'react';
import './ViewReportPage.css';
import Navbar from '../../component/Navbar';

const ViewReportPage = () => {
    const [urls, setUrls] = useState([{ id: 1, url: '' }]);
    const [reportData, setReportData] = useState([]);
    const [columnHeaders, setColumnHeaders] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const addUrlField = () => {
        setUrls([...urls, { id: Date.now(), url: '' }]);
    };

    const removeUrlField = (id) => {
        if (urls.length === 1) return;
        setUrls(urls.filter((urlObj) => urlObj.id !== id));
    };

    const handleUrlChange = (e, id) => {
        const updatedUrls = urls.map((urlObj) =>
            urlObj.id === id ? { ...urlObj, url: e.target.value } : urlObj
        );
        setUrls(updatedUrls);
    };

    const fetchReports = async () => {
        setIsLoading(true);
        let extractedData = {};
        let headers = new Set();

        for (let urlObj of urls) {
            try {
                const response = await fetch(`/DependencyManager/api/fetchReport?url=${encodeURIComponent(urlObj.url)}`);
                if (!response.ok) throw new Error(`Failed to fetch: ${urlObj.url}`);

                const htmlText = await response.text();
                const parser = new DOMParser();
                const doc = parser.parseFromString(htmlText, 'text/html');

                let h2Element = doc.querySelector('h2');
                let columnHeader = h2Element?.textContent.split('/')[1]?.split(':')[0] || 'Unknown Report';
                headers.add(columnHeader);

                let packagesHeader = [...doc.querySelectorAll('h3')].find(h3 => h3.textContent.includes('Packages'));
                let table = packagesHeader?.nextElementSibling;
                let tbody = table?.querySelector('tbody');
                let rows = tbody?.querySelectorAll('tr') || [];

                for (let row of rows) {
                    let cells = row.querySelectorAll('td');
                    if (cells.length < 3) continue;

                    let firstTdValue = cells[0].textContent.trim().toLowerCase();
                    let packageName = cells[1].textContent.trim();
                    if (firstTdValue === 'app') packageName += ' (app)';
                    let version = cells[2].textContent.trim();

                    let key = `${firstTdValue}-${packageName}`;
                    if (!extractedData[key]) extractedData[key] = { packageName };
                    extractedData[key][columnHeader] = version;
                }
            } catch (error) {
                console.error(`Error processing ${urlObj.url}:`, error);
            }
        }

        let sortedData = Object.values(extractedData).sort((a, b) => {
            if (a.packageName.toLowerCase().includes('app') && !b.packageName.toLowerCase().includes('app')) return -1;
            if (b.packageName.toLowerCase().includes('app') && !a.packageName.toLowerCase().includes('app')) return 1;
            return 0;
        });

        setColumnHeaders([...headers]);
        setReportData(sortedData);
        setIsLoading(false);
    };

    return (
        <>
            <Navbar />
            <div className='view-report-containerr'>
                <div style={{ textAlign: 'center' }}>
                    <h1 style={{ color: 'white', fontFamily: "'Alfa Slab One', cursive", letterSpacing: "1px", fontWeight: "lighter" }}>
                        View Report
                    </h1>
                </div>
                <br/>

                <div className="upload-containerr">
                    {urls.map((urlObj, index) => (
                        <div key={urlObj.id} className="upload-fieldr">
                            <label>URL {index + 1}:</label>
                            <input
                                type="text"
                                value={urlObj.url}
                                onChange={(e) => handleUrlChange(e, urlObj.id)}
                                className="upload-inputr"
                            />
                            {urls.length > 1 && (
                                <button className="remove-buttonr" onClick={() => removeUrlField(urlObj.id)} title="Remove this URL">-</button>
                            )}
                        </div>
                    ))}
                    <button className="add-buttonr" onClick={addUrlField} title="Add a URL">+</button>
                    <button className="upload-buttonr" onClick={fetchReports} title="Fetch Reports">View Report</button>
                </div>

                {isLoading && <p style={{ textAlign: 'center', color: 'white' }}>Fetching reports...</p>}

                {!isLoading && reportData.length > 0 && (
                    <div className="table-containerr">
                        <table className="compare-tabler">
                            <thead>
                                <tr>
                                    <th>Package Name</th>
                                    {columnHeaders.map((header, index) => (
                                        <th key={index}>{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map((entry, index) => (
                                    <tr key={index}>
                                        <td>{entry.packageName}</td>
                                        {columnHeaders.map((header, idx) => (
                                            <td key={idx}>{entry[header] || '—'}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
};

export default ViewReportPage;
