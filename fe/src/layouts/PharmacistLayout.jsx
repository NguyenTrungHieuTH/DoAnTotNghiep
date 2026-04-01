import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { useSidebar } from '../context/SidebarContext';
import { Home, FileText, Package, Plus, BarChart3 } from 'lucide-react';

const menuItems = [
  { path: '/pharmacist', label: 'Đơn thuốc chờ cấp phát', icon: <Home size={20} /> },
  { path: '/pharmacist/prescription-history', label: 'Lịch sử phát thuốc', icon: <FileText size={20} /> },
  { path: '/pharmacist/medicine-stock', label: 'Kho thuốc', icon: <Package size={20} /> },
  { path: '/pharmacist/import-medicine', label: 'Nhập kho', icon: <Plus size={20} /> },
  { path: '/pharmacist/stock-transaction', label: 'Lịch sử nhập/xuất', icon: <BarChart3 size={20} /> },
];

const PharmacistLayout = () => {
  const { isOpen } = useSidebar();
  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar menuItems={menuItems} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className={`flex-1 p-6 lg:p-8 transition-all duration-300 page-enter ${isOpen ? 'ml-64' : 'ml-20'}`}>
          <div className="max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default PharmacistLayout;
