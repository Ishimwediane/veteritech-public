'use client';

import React, { useState, ChangeEvent, FormEvent } from 'react';

const ReportsPage = () => {
  const [reports, setReports] = useState([
    {
      id: 1,
      jobTitle: 'Treat cattle with foot rot',
      animal: 'Cattle',
      owner: 'Farmer John',
      ownerLocation: 'Gitarama',
      diagnosis: 'Foot rot infection',
      treatment: 'Antibiotics for 7 days',
      date: '2025-07-10',
    },
  ]);

  const [formData, setFormData] = useState({
    jobTitle: '',
    animal: '',
    owner: '',
    ownerLocation: '',
    diagnosis: '',
    treatment: '',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newReport = {
      id: reports.length + 1,
      ...formData,
      date: new Date().toISOString().split('T')[0],
    };
    setReports([newReport, ...reports]);
    setFormData({
      jobTitle: '',
      animal: '',
      owner: '',
      ownerLocation: '',
      diagnosis: '',
      treatment: '',
    });
    alert('Report saved and sent to farmer.');
  };

  const handleLogout = () => {
    alert('Logged out! Implement real logout logic here.');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-4">Reports</h2>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow mb-8"
        >
          <h3 className="text-lg font-semibold mb-4">New Report</h3>

          <input
            type="text"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder="Job Title"
            required
            className="w-full mb-3 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700"
          />

          <input
            type="text"
            name="animal"
            value={formData.animal}
            onChange={handleChange}
            placeholder="Animal Treated"
            required
            className="w-full mb-3 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700"
          />

          <input
            type="text"
            name="owner"
            value={formData.owner}
            onChange={handleChange}
            placeholder="Owner Name"
            required
            className="w-full mb-3 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700"
          />

          <input
            type="text"
            name="ownerLocation"
            value={formData.ownerLocation}
            onChange={handleChange}
            placeholder="Owner Location"
            required
            className="w-full mb-3 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700"
          />

          <textarea
            name="diagnosis"
            value={formData.diagnosis}
            onChange={handleChange}
            placeholder="Diagnosis"
            required
            rows={3}
            className="w-full mb-3 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700 resize-none"
          />

          <textarea
            name="treatment"
            value={formData.treatment}
            onChange={handleChange}
            placeholder="Treatment Description"
            required
            rows={3}
            className="w-full mb-3 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-700 resize-none"
          />

          <button
            type="submit"
            className="bg-green-700 text-white px-5 py-2 rounded-md font-semibold hover:bg-green-800 transition"
          >
            Save & Send Report
          </button>
        </form>

        <h3 className="text-xl font-semibold mb-4">Previous Reports</h3>
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white p-4 rounded-md shadow border border-gray-200"
            >
              <p><strong>Job:</strong> {report.jobTitle}</p>
              <p><strong>Animal:</strong> {report.animal}</p>
              <p><strong>Owner:</strong> {report.owner} ({report.ownerLocation})</p>
              <p><strong>Diagnosis:</strong> {report.diagnosis}</p>
              <p><strong>Treatment:</strong> {report.treatment}</p>
              <p className="text-xs text-gray-500 mt-1">Date: {report.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
