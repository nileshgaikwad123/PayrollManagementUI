import React, { useState, useEffect, useRef } from "react";
import { Bell, ChevronDown, Menu, User } from "lucide-react";
import ChangePasswordModal from "./ChangePasswordModal";
import { useAuth } from "../hooks/useAuth";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { toast } from "sonner";
import { type Notification, markAllAsRead, markOneNotificationRead } from "../features/Notifications/notificationSlice";
import { markAllNotificationsAsRead } from "../Services/notificationService";

interface NavbarProps {
  toggleSidebar: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ toggleSidebar }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();

  const dispatch: AppDispatch = useDispatch();
  const { notifications, unreadCount } = useSelector((state: RootState) => state.notifications);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    if (!isNotificationOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isNotificationOpen]);

 const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    try {
        await markAllNotificationsAsRead();
        dispatch(markAllAsRead());
        toast.success("All notifications marked as read.");
    } catch {
        toast.error("Failed to mark notifications as read.");
    }
}

  const openChangePasswordModal = () => {
    setIsModalOpen(true);
    setIsDropdownOpen(false);
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
  };

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return <User className="h-5 w-5 text-blue-700" />;
  };

   const handleNotificationClick = (notification: Notification) => {
  console.log("Clicked on notification:", notification);

  if (!notification.isRead) {
    console.log("Dispatching action to mark as read for ID:", notification.id);
    dispatch(markOneNotificationRead(notification.id));
  } else {
    console.log("Notification is already read. No action dispatched.");
  }
};

  const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString.endsWith('Z') ? dateString : dateString + 'Z');
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) {
    return date.toLocaleDateString(); 
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return `${Math.floor(interval)} months ago`;
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return `${Math.floor(interval)} days ago`;
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return `${Math.floor(interval)} hours ago`;
  }
  interval = seconds / 60;
  if (interval > 1) {
    return `${Math.floor(interval)} minutes ago`;
  }
  if (seconds < 60) {
      return "Just now";
  }
  return "Just now"; 
};

  return (
    <>
    <header className="bg-white border-t border-r border-b border-[#2eacb3] shadow-sm px-5 py-1 flex justify-between items-center sticky top-0 z-50">
        {/* Left Section */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-md hover:bg-gray-100 focus:outline-none"
          >
            <Menu className="h-6 w-6 text-gray-700" />
          </button>

          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Current Location:</span>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
              Plant 1
            </span>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-6">
          <div className="relative" ref={notificationRef}>
            <button onClick={() => setIsNotificationOpen(!isNotificationOpen)} className="relative cursor-pointer p-2 rounded-full hover:bg-gray-100">
              <Bell className="h-5 w-5 text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-medium">
                  {unreadCount}
                </span>
              )}
            </button>
            {isNotificationOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-gray-200 rounded-md shadow-lg z-10">
              <div className="p-3 flex justify-between items-center border-b">
                <h3 className="font-semibold text-gray-800">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-sm text-blue-600 hover:underline">
                    Mark all as read
                  </button>
                )}
              </div>
                    <ul className="py-1 text-sm text-gray-700 max-h-80 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map(notif => (
                    <li key={notif.id} onClick={() => handleNotificationClick(notif)} className="border-b last:border-b-0 hover:bg-gray-50 cursor-pointer">
                      <div className="px-4 py-3 flex items-start space-x-3">
                        <div className="shrink-0 pt-1">
                          {!notif.isRead && (
                            <span className="block w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <p className={`text-gray-800 ${!notif.isRead ? 'font-semibold' : 'font-normal'}`}>
                            {notif.message}
                          </p>
                          <span className="text-xs text-gray-400 mt-1 block">
                            {formatTimeAgo(notif.createdAt)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="px-4 py-5 text-center text-gray-500">No new notifications</li>
                )}
              </ul>
                 </div>
            )}
          </div>

          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <div
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center space-x-3 cursor-pointer p-2 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-blue-200 flex items-center justify-center font-bold text-blue-700">
                {getInitials()}
              </div>
              <div className="text-left">
                <div className="text-sm font-medium text-gray-900">
                  {user ? `${user.firstName} ${user.lastName}` : "User"}
                </div>
                <div className="text-xs text-gray-500">
                  {user?.email || "..."}
                </div>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </div>

            {/* Dropdown Menu - visibility is now controlled by state */}
            <div
              className={`absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg ${
                isDropdownOpen ? "block" : "hidden"
              }`}
            >
              <ul className="py-1 text-sm text-gray-700">
                <li className="px-4 py-2 hover:bg-gray-50 cursor-pointer">
                  Profile Settings
                </li>
                <li
                  onClick={openChangePasswordModal}
                  className="px-4 py-2 hover:bg-gray-50 cursor-pointer"
                >
                  Change Password
                </li>
                <li className="px-4 py-2 hover:bg-gray-50 cursor-pointer">
                  Switch Plant
                </li>
                <li
                  onClick={handleLogout}
                  className="px-4 py-2 hover:bg-red-50 text-red-600 cursor-pointer border-t"
                >
                  Logout
                </li>
              </ul>
            </div>
          </div>
        </div>
      </header>
      <ChangePasswordModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default Navbar;
