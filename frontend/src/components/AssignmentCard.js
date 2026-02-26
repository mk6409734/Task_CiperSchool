import React from 'react';
import { Link } from 'react-router-dom';
import './AssignmentCard.scss';

const AssignmentCard = ({ assignment }) => {
  const getDifficultyClass = (difficulty) => {
    return `assignment-card__difficulty--${difficulty.toLowerCase()}`;
  };

  return (
    <Link 
      to={`/assignment/${assignment._id}`} 
      className="assignment-card"
    >
      <div className="assignment-card__header">
        <h3 className="assignment-card__title">{assignment.title}</h3>
        <span className={`assignment-card__difficulty ${getDifficultyClass(assignment.difficulty)}`}>
          {assignment.difficulty}
        </span>
      </div>
      
      <p className="assignment-card__description">
        {assignment.description}
      </p>
      
      {assignment.tags && assignment.tags.length > 0 && (
        <div className="assignment-card__tags">
          {assignment.tags.map((tag, index) => (
            <span key={index} className="assignment-card__tag">
              {tag}
            </span>
          ))}
        </div>
      )}
      
      <div className="assignment-card__footer">
        <span className="assignment-card__cta">Start Assignment →</span>
      </div>
    </Link>
  );
};

export default AssignmentCard;
