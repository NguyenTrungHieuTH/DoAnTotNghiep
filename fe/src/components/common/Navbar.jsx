import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSidebar } from '../../context/SidebarContext'
import { Bell, Settings, PawPrint } from 'lucide-react'

const Navbar = () => {
    const { user } = useAuth()
    const { isOpen } = useSidebar()

    return (
        <div className={`sticky top-0 bg-white/90 backdrop-blur-xl border-b border-slate-200/70 transition-all duration-300 z-40 ${isOpen ? 'ml-64' : 'ml-20'
            }`}>
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-white/70 via-white/40 to-slate-50/60" />
            <div className="relative px-6 py-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 shadow-md flex items-center justify-center">
                            <PawPrint size={18} className="text-white" />
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">VetCare</p>
                            <h2 className="text-xl font-semibold text-slate-900">Thống kê & Quản lý</h2>
                            <p className="text-sm text-slate-500">
                                Xin chào, <span className="font-medium text-slate-700">{user?.name}</span> • <span className="capitalize font-semibold text-blue-700">{user?.role}</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                            Trực tuyến
                        </span>
                        <button className="p-2.5 bg-white/80 hover:bg-white rounded-2xl transition-all duration-200 text-slate-500 hover:text-blue-600 relative border border-slate-200/70 shadow-sm">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                        </button>
                        <button className="p-2.5 bg-white/80 hover:bg-white rounded-2xl transition-all duration-200 text-slate-500 hover:text-blue-600 border border-slate-200/70 shadow-sm">
                            <Settings size={20} />
                        </button>
                        <div className="flex items-center gap-3 pl-4 border-l border-slate-200/70 ml-1">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-slate-800 leading-none mb-1">{user?.name}</p>
                                <p className="text-xs text-slate-500 leading-none capitalize">{user?.role}</p>
                            </div>
                            <img
                                src={user?.avatar || "https://ui-avatars.com/api/?name=" + user?.name + "&background=0D8ABC&color=fff"}
                                alt={user?.name}
                                className="w-10 h-10 rounded-2xl border border-slate-200 shadow-sm object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Navbar
