import React from 'react';
import ProfileDropdown from '../Profile/ProfileDropdown';
import NotificationDropdown from '../Notification/Notification';
import { Link } from 'react-router-dom';

const LOGO_SRC = "/logo.png";

const Navbar = () => (
  <header className="
      sticky top-0 z-50 h-16
      flex justify-between items-center
      w-full px-4 md:px-8 py-3
      bg-black backdrop-blur-md
      shadow-[0_2px_16px_rgba(80,110,200,0.08)]
      border-b border-blue-100
  ">
    <Link to="/admin/dashboard" className="flex items-center gap-2 group">
      {LOGO_SRC ? (
        <img
          src={LOGO_SRC}
          alt="Logo"
          className="h-9 w-auto drop-shadow-sm transition-transform group-hover:scale-105"
        />
      ) : (
        <span className="text-xl font-bold text-blue-700">GSL</span>
      )}
    </Link>
    <div className="flex items-center gap-4 md:gap-8">
      <NotificationDropdown />
      <ProfileDropdown />
    </div>
  </header>
);

export default Navbar;
