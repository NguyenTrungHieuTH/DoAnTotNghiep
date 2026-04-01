import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'
import { useSidebar } from '../context/SidebarContext'
import {
    BarChart3,
    PawPrint,
    Calendar,
    Users,
    FileText,
    Briefcase,
    ShoppingBag
} from 'lucide-react'

const AdminLayout = () => {
    const { isOpen } = useSidebar()

    const menuItems = [
        { path: '/admin', label: 'Tổng quan', icon: <BarChart3 size={20} /> },
        { path: '/admin/medical-records', label: 'Hồ sơ bệnh án', icon: <FileText size={20} /> },
        { path: '/admin/staff', label: 'Nhân viên', icon: <Briefcase size={20} /> },
        { path: '/admin/services', label: 'Dịch vụ', icon: <ShoppingBag size={20} /> },
        { path: '/admin/pets', label: 'Thú nuôi', icon: <PawPrint size={20} /> },
        { path: '/admin/appointments', label: 'Lịch hẹn', icon: <Calendar size={20} /> },
        { path: '/admin/owners', label: 'Chủ nuôi', icon: <Users size={20} /> }
    ]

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
    )
}

export default AdminLayout
