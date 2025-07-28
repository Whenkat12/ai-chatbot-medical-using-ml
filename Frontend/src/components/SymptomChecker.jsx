import React, { useState } from 'react';

const API_URL = 'http://localhost:8000/api/symptom-checker';

// Helper to parse and render Gemini's structured response
function SymptomSections({ result }) {
  // More robust: extract any section with a heading ending in ':'
  const sections = {};
  let current = null;
  result.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    // Match any heading ending with a colon (e.g., 'Symptoms:', 'General Recommendations:')
    const headingMatch = /^([A-Za-z0-9 ,'-]+):$/.exec(trimmed);
    if (headingMatch) {
      current = headingMatch[1];
    } else if (current && /^- /.test(trimmed)) {
      if (!sections[current]) sections[current] = [];
      sections[current].push(trimmed.replace(/^- /, ''));
    }
  });
  // If no sections found, fallback to raw output
  const sectionKeys = Object.keys(sections);
  if (sectionKeys.length === 0) {
    return (
      <div className="w-full mt-6 p-6 bg-neutral-50 dark:bg-neutral-900 rounded-xl shadow border border-neutral-200 dark:border-neutral-700">
        <pre className="whitespace-pre-line text-neutral-800 dark:text-neutral-100 text-sm font-mono">{result}</pre>
      </div>
    );
  }
  return (
    <div className="w-full mt-6 grid gap-6">
      {sectionKeys.map((key) => (
        <div key={key} className="p-4 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 shadow">
          <div className="font-bold text-primary-700 dark:text-primary-300 mb-2">{key}</div>
          <ul className="list-disc pl-5 text-neutral-800 dark:text-neutral-100">
            {sections[key].map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

const SymptomChecker = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheck = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: input })
      });
      const data = await res.json();
      if (data.response) {
        setResult(data.response);
      } else if (data.detail) {
        setError(data.detail);
      } else {
        setError('Sorry, I could not find symptoms for that condition.');
      }
    } catch (err) {
      setError('Sorry, there was an error connecting to the assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900 py-8 px-2 md:px-0">
      <div className="w-full max-w-xl bg-white dark:bg-neutral-800 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 flex flex-col items-center p-8">
        <h2 className="text-2xl font-bold text-primary-700 dark:text-primary-300 mb-4">Symptom Checker</h2>
        <input
          className="w-full px-4 py-3 rounded-xl border border-neutral-200 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 mb-4"
          type="text"
          placeholder="Enter a disease or condition (e.g. diabetes, flu, migraine)"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          onClick={handleCheck}
          disabled={loading || !input.trim()}
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl transition-all duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mb-4 flex items-center justify-center"
        >
          {loading ? (
            <span className="flex items-center"><span className="loader mr-2 w-4 h-4 border-2 border-t-2 border-gray-200 border-t-primary-600 rounded-full animate-spin"></span>Checking...</span>
          ) : 'Check Symptoms'}
        </button>
        {error && (
          <div className="text-red-500 font-medium mt-2 flex flex-col items-center">
            {error}
            <button
              onClick={handleCheck}
              className="mt-2 px-4 py-2 bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition"
              disabled={loading}
            >
              Retry
            </button>
          </div>
        )}

        {result && (
          <SymptomSections result={result} />
        )}
      </div>
    </div>
  );
};

export default SymptomChecker;
