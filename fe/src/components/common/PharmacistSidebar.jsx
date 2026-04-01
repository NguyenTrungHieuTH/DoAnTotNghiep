import React from 'react';

const PharmacistSidebar = () => (
  <div className="w-64 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-200 h-full flex flex-col border-r border-slate-800">
    <div className="p-4 font-semibold text-lg border-b border-slate-800">Dược sĩ</div>
    <nav className="flex-1 p-4">
      <ul className="space-y-2">
        <li>
          <a href="/pharmacist" className="block px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white">Đơn thuốc chờ cấp phát</a>
        </li>
      </ul>
    </nav>
  </div>
);

export default PharmacistSidebar;
