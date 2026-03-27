import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="flex h-20 items-center justify-between px-8 bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
      <div className="flex items-center space-x-8 flex-1">
        {/* Title Heading Removed */}
      </div>
      
      {/* User Account Info */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center p-1.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            JD
          </div>
          <div className="ml-3 hidden md:block text-right mr-1">
            <p className="text-sm font-medium text-gray-700">John Doe</p>
            <p className="text-xs text-gray-500">Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
};
