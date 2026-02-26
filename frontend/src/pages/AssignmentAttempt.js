import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { assignmentAPI, queryAPI, hintAPI } from '../services/api';
import './AssignmentAttempt.scss';

const AssignmentAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [assignment, setAssignment] = useState(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [hint, setHint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [activeTab, setActiveTab] = useState('question'); // question, schema, sample

  useEffect(() => {
    fetchAssignment();
  }, [id]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await assignmentAPI.getById(id);
      setAssignment(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to load assignment');
      console.error('Error fetching assignment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteQuery = async () => {
    if (!query.trim()) {
      setError('Please enter a SQL query');
      return;
    }

    try {
      setExecuting(true);
      setError(null);
      setResults(null);
      setAttemptCount(prev => prev + 1);

      const response = await queryAPI.execute(query, id);
      setResults(response.data.data);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to execute query';
      setError(errorMessage);
      console.error('Query execution error:', err);
    } finally {
      setExecuting(false);
    }
  };

  const handleGetHint = async () => {
    try {
      setLoadingHint(true);
      const response = await hintAPI.generate(id, query, attemptCount + 1);
      setHint(response.data.data.hint);
    } catch (err) {
      console.error('Error getting hint:', err);
      setHint('Unable to generate hint at this time. Try reviewing the table schema and question requirements.');
    } finally {
      setLoadingHint(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="container">
        <div className="error-message">
          <div className="error-message__title">Assignment Not Found</div>
          <p>The requested assignment could not be found.</p>
          <button onClick={() => navigate('/')} className="btn btn--primary">
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="assignment-attempt">
      <div className="assignment-attempt__container">
        {/* Left Panel - Question & Context */}
        <div className="assignment-attempt__left">
          <div className="assignment-attempt__header">
            <button 
              onClick={() => navigate('/')} 
              className="assignment-attempt__back"
            >
              ← Back
            </button>
            <h1 className="assignment-attempt__title">{assignment.title}</h1>
            <span className={`difficulty-badge difficulty-badge--${assignment.difficulty.toLowerCase()}`}>
              {assignment.difficulty}
            </span>
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tabs__button ${activeTab === 'question' ? 'tabs__button--active' : ''}`}
              onClick={() => setActiveTab('question')}
            >
              Question
            </button>
            <button
              className={`tabs__button ${activeTab === 'schema' ? 'tabs__button--active' : ''}`}
              onClick={() => setActiveTab('schema')}
            >
              Schema
            </button>
            <button
              className={`tabs__button ${activeTab === 'sample' ? 'tabs__button--active' : ''}`}
              onClick={() => setActiveTab('sample')}
            >
              Sample Data
            </button>
          </div>

          {/* Tab Content */}
          <div className="assignment-attempt__content">
            {activeTab === 'question' && (
              <div className="question-panel">
                <h3 className="question-panel__title">Assignment Question</h3>
                <p className="question-panel__text">{assignment.question}</p>
              </div>
            )}

            {activeTab === 'schema' && (
              <div className="schema-panel">
                <h3 className="schema-panel__title">Table Schemas</h3>
                {assignment.tables.map((table, index) => (
                  <div key={index} className="schema-panel__table">
                    <h4>{table.name}</h4>
                    <pre>{table.schema}</pre>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'sample' && (
              <div className="sample-panel">
                <h3 className="sample-panel__title">Sample Data</h3>
                {assignment.sampleData && Object.entries(assignment.sampleData).map(([tableName, rows]) => (
                  <div key={tableName} className="sample-panel__table">
                    <h4>{tableName}</h4>
                    {rows.length > 0 ? (
                      <div className="data-table-wrapper">
                        <table className="data-table">
                          <thead>
                            <tr>
                              {Object.keys(rows[0]).map((col) => (
                                <th key={col}>{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((row, idx) => (
                              <tr key={idx}>
                                {Object.values(row).map((val, i) => (
                                  <td key={i}>{val !== null ? String(val) : 'NULL'}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p>No sample data available</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - SQL Editor & Results */}
        <div className="assignment-attempt__right">
          <div className="editor-section">
            <div className="editor-section__header">
              <h3>SQL Editor</h3>
              <div className="editor-section__actions">
                <button
                  onClick={handleGetHint}
                  disabled={loadingHint}
                  className="btn btn--secondary btn--sm"
                >
                  {loadingHint ? 'Loading...' : '💡 Get Hint'}
                </button>
                <button
                  onClick={handleExecuteQuery}
                  disabled={executing || !query.trim()}
                  className="btn btn--primary btn--sm"
                >
                  {executing ? 'Executing...' : '▶ Run Query'}
                </button>
              </div>
            </div>

            <div className="editor-wrapper">
              <Editor
                height="250px"
                defaultLanguage="sql"
                theme="vs-light"
                value={query}
                onChange={(value) => setQuery(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>
          </div>

          {/* Hint Display */}
          {hint && (
            <div className="hint-box">
              <div className="hint-box__header">
                <span className="hint-box__icon">💡</span>
                <span className="hint-box__title">Hint</span>
              </div>
              <p className="hint-box__content">{hint}</p>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="error-box">
              <div className="error-box__header">
                <span className="error-box__icon">❌</span>
                <span className="error-box__title">Error</span>
              </div>
              <p className="error-box__content">{error}</p>
            </div>
          )}

          {/* Results Display */}
          {results && (
            <div className="results-section">
              <div className="results-section__header">
                <h3>Query Results</h3>
                <span className="results-section__meta">
                  {results.rowCount} {results.rowCount === 1 ? 'row' : 'rows'} • {results.executionTime}
                </span>
              </div>

              {results.rows.length > 0 ? (
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        {results.columns.map((col, idx) => (
                          <th key={idx}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx}>
                              {cell !== null ? String(cell) : 'NULL'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="results-section__empty">Query executed successfully with no results.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignmentAttempt;
