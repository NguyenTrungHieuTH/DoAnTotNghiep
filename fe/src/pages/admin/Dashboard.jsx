import React from 'react'
import DashboardCard from '../../components/common/DashboardCard'
import { PawPrint, Users, Calendar, FileText } from 'lucide-react'

const AdminDashboard = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Tổng quan</h1>
                <p className="text-slate-500 mt-2">Thống kê chung của phòng khám</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard
                    title="Thú nuôi"
                    value="124"
                    icon={PawPrint}
                    color="blue"
                />
                <DashboardCard
                    title="Chủ nuôi"
                    value="58"
                    icon={Users}
                    color="green"
                />
                <DashboardCard
                    title="Lịch hẹn hôm nay"
                    value="12"
                    icon={Calendar}
                    color="purple"
                />
                <DashboardCard
                    title="Hồ sơ bệnh án"
                    value="89"
                    icon={FileText}
                    color="red"
                />
            </div>

            {/* Recent Activity */}
            <div className="panel p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Hoạt động gần đây</h2>
                <div className="space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                        <div>
                            <p className="font-medium text-slate-900">Lịch hẹn mới từ Khách Hàng</p>
                            <p className="text-sm text-slate-500">Thú nuôi: Mèo Miêu - 10:30 AM</p>
                        </div>
                        <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full">Mới</span>
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                        <div>
                            <p className="font-medium text-slate-900">Thêm thú nuôi mới</p>
                            <p className="text-sm text-slate-500">Chủ nuôi: Nguyễn Văn A</p>
                        </div>
                        <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full">Cập nhật</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard
