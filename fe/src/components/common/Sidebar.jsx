import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSidebar } from '../../context/SidebarContext'
import { Home, LogOut, Menu, X } from 'lucide-react'


const pharmacistMenu = [
    { path: '/pharmacist', label: 'Đơn thuốc chờ cấp phát', icon: <Home size={20} /> },
    { path: '/pharmacist/prescription-history', label: 'Lịch sử phát thuốc', icon: <Home size={20} /> },
]

const Sidebar = ({ role, menuItems }) => {
    const { user, logout } = useAuth()
    const { isOpen, setIsOpen } = useSidebar()
    const location = useLocation()

    // Determine menu by role if not provided
    let items = menuItems
    if (!items && user) {
        if (user.role === 'pharmacist') items = pharmacistMenu
    }

    const handleLogout = () => {
        logout()
    }

    return (
        <>
            {/* Sidebar */}
            <div className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-r border-slate-800 text-slate-300 transition-all duration-300 ease-out z-50 ${isOpen ? 'w-64' : 'w-20'}`}>
                {/* Header */}
                <div className="h-[73px] px-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 backdrop-blur-md">
                    {isOpen && (
                        <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-2xl">🐾</span>
                            <h1 className="font-semibold text-lg text-white tracking-wide truncate">VetCare</h1>
                        </div>
                    )}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
                    >
                        {isOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                {/* Menu Items */}
                <nav className="mt-6 px-3 space-y-1">
                    {items && items.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${location.pathname === item.path
                                ? 'bg-white/10 text-white font-medium'
                                : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                            }`}
                            title={!isOpen ? item.label : ''}
                        >
                            <div className={`${location.pathname === item.path ? 'text-blue-300' : 'text-slate-500 group-hover:text-slate-300'} transition-colors`}>
                                {item.icon}
                            </div>
                            {isOpen && <span className="truncate">{item.label}</span>}
                        </Link>
                    ))}
                </nav>

                {/* Logout */}
                <div className="absolute bottom-6 left-0 right-0 px-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-slate-800/50 hover:bg-red-500/10 text-slate-300 hover:text-red-400 rounded-xl transition-all duration-200"
                        title="Đăng xuất"
                    >
                        <LogOut size={18} className={isOpen ? '' : 'mx-auto'} />
                        {isOpen && <span className="font-medium font-sm">Đăng xuất</span>}
                    </button>
                </div>
            </div>

            {/* Main content wrapper padding adjustment handled in specific layouts */}
        </>
    )
}

export default Sidebar
