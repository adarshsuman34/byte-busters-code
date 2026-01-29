import React from 'react';

interface MenuIconProps {
  isOpen: boolean;
}

const MenuIcon: React.FC<MenuIconProps> = ({ isOpen }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="transition-transform duration-300 ease-in-out"
  >
    <line
      x1="3"
      y1="12"
      x2="21"
      y2="12"
      className="transition-all duration-300 ease-in-out"
      style={{
        transform: isOpen ? 'rotate(45deg) translate(5px, -5px)' : 'none',
      }}
    ></line>
    <line
      x1="3"
      y1="6"
      x2="21"
      y2="6"
      className="transition-all duration-300 ease-in-out"
      style={{
        opacity: isOpen ? 0 : 1,
      }}
    ></line>
    <line
      x1="3"
      y1="18"
      x2="21"
      y2="18"
      className="transition-all duration-300 ease-in-out"
       style={{
        transform: isOpen ? 'rotate(-45deg) translate(-5px, 5px)' : 'none',
      }}
    ></line>
  </svg>
);

export default MenuIcon;