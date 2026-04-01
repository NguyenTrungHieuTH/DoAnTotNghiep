import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSidebar } from '../../context/SidebarContext'
import { Bell, Settings, User } from 'lucide-react'

const Navbar = () => {
    const { user } = useAuth()
    const { isOpen } = useSidebar()

    return (
        <div className={`sticky top-0 bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-200/70 px-6 py-4 transition-all duration-300 z-40 ${isOpen ? 'ml-64' : 'ml-20'
            }`}>
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Thống kê & Quản lý</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Xin chào, <span className="font-medium text-slate-700">{user?.name}</span> • <span className="capitalize font-semibold text-blue-700">{user?.role}</span>
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all duration-200 text-slate-500 hover:text-blue-600 relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                    </button>
                    <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all duration-200 text-slate-500 hover:text-blue-600">
                        <Settings size={20} />
                    </button>
                    <div className="flex items-center gap-3 pl-4 border-l border-slate-200 ml-2">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-slate-800 leading-none mb-1">{user?.name}</p>
                            <p className="text-xs text-slate-500 leading-none capitalize">{user?.role}</p>
                        </div>
                        <img 
                            src={user?.avatar || "https://ui-avatars.com/api/?name=" + user?.name + "&background=0D8ABC&color=fff"} 
                            alt={user?.name} 
                            className="w-10 h-10 rounded-xl border border-slate-200 shadow-sm object-cover" 
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Navbar
