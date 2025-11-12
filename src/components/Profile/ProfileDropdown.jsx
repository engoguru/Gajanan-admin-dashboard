import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoChevronDown } from 'react-icons/io5';
import { useAuth } from '../../Auth/Auth';

const ProfileDropdown = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handleClickOutside = e => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = ['Change Password', 'Sign Out'];

  const handleSelect = item => {
    setOpen(false);

    if (item === 'Sign Out') {
      logout();
      localStorage.clear();
      sessionStorage.clear();
      navigate('/login');
    } else if (item === 'Change Password') {
      navigate('/admin/changepassword');
    }
  };

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center space-x-2 focus:outline-none"
      >
        <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
          {user?.fullName?.[0] || 'U'}
        </div>
        <span className="text-black">{user?.fullName || 'User'}</span>
        <IoChevronDown className="h-4 w-4 text-black" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-lg py-1 z-20">
          {menuItems.map(item => (
            <button
              key={item}
              onClick={() => handleSelect(item)}
              className="block w-full text-left px-4 py-2 hover:bg-gray-100"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;