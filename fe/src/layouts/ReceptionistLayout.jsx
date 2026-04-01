import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/common/Sidebar'
import Navbar from '../components/common/Navbar'
import { useSidebar } from '../context/SidebarContext'
import { UserCheck, PawPrint, Calendar, Users, ShoppingBag, CreditCard } from 'lucide-react'

const ReceptionistLayout = () => {
    const { isOpen } = useSidebar()
    const menuItems = [
        { path: '/receptionist/reception', label: 'Tiếp đón', icon: <UserCheck size={20} /> },
        { path: '/receptionist/pets', label: 'Thú nuôi', icon: <PawPrint size={20} /> },
        { path: '/receptionist/appointments', label: 'Lịch hẹn', icon: <Calendar size={20} /> },
        { path: '/receptionist/owners', label: 'Chủ nuôi', icon: <Users size={20} /> },
        { path: '/receptionist/services', label: 'Dịch vụ', icon: <ShoppingBag size={20} /> },
        { path: '/receptionist/payment-history', label: 'Lịch sử thanh toán', icon: <CreditCard size={20} /> }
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

export default ReceptionistLayout
