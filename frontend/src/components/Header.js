import React from 'react';
import { Link } from 'react-router-dom';
import './Header.scss';

const Header = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="header__content">
          <Link to="/" className="header__logo">
            <span className="header__logo-icon">📝</span>
            <span className="header__logo-text">MohitSQLStudio</span>
          </Link>
          
          <nav className="header__nav">
            <Link to="/" className="header__nav-link">
              Assignments
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
