import React, { useRef, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiBell } from 'react-icons/fi';
import { markAllRead } from "../../redux/notification/NotificationSlice";

const NotificationDropdown = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.notification.list);
  const unreadCount = useSelector((state) => state.notification.unreadCount);

  const [open, setOpen] = useState(false);

  const ref = useRef(null);

  // Close on click outside
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // Mark all as read when dropdown is opened
  useEffect(() => {
    if (open && unreadCount) {
      dispatch(markAllRead());
    }
  }, [open, unreadCount, dispatch]);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((prev) => !prev)} className="relative">
        <FiBell className="h-6 text-red-900 w-6" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg z-50">
          <div className="p-4 border-b font-semibold text-gray-700">Notifications</div>
          <ul className="max-h-60 overflow-y-auto">
            {notifications.length === 0 ? (
              <li className="p-4 text-sm text-gray-500">No notifications.</li>
            ) : (
              notifications.map((note) => (
                <li key={note.id} className="p-3 text-sm hover:bg-gray-100 cursor-pointer border-b last:border-b-0">
                  <span className="font-medium">{note.message}</span>
                  <br />
                  <span className="text-xs text-gray-400">{note.timestamp && new Date(note.timestamp).toLocaleString()}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
