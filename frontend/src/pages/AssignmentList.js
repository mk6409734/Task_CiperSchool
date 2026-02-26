import React, { useState, useEffect } from 'react';
import { assignmentAPI } from '../services/api';
import AssignmentCard from '../components/AssignmentCard';
import './AssignmentList.scss';

const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await assignmentAPI.getAll();
      setAssignments(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to load assignments. Please try again later.');
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-message">
          <div className="error-message__title">Error</div>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="assignment-list">
      <div className="container">
        <div className="assignment-list__header">
          <h1 className="assignment-list__title">SQL Assignments</h1>
          <p className="assignment-list__subtitle">
            Practice your SQL skills with our interactive assignments
          </p>
        </div>

        {assignments.length === 0 ? (
          <div className="assignment-list__empty">
            <p>No assignments available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="assignment-list__grid">
            {assignments.map((assignment) => (
              <AssignmentCard key={assignment._id} assignment={assignment} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentList;
