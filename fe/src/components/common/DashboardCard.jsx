import React from 'react'

const DashboardCard = ({ title, value, icon: Icon, color = 'blue' }) => {
    const colorClasses = {
        blue: 'bg-white border-blue-100 hover:border-blue-300',
        green: 'bg-white border-emerald-100 hover:border-emerald-300',
        red: 'bg-white border-red-100 hover:border-red-300',
        purple: 'bg-white border-purple-100 hover:border-purple-300',
        amber: 'bg-white border-amber-100 hover:border-amber-300'
    }

    const iconBgClasses = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-emerald-50 text-emerald-600',
        red: 'bg-red-50 text-red-600',
        purple: 'bg-purple-50 text-purple-600',
        amber: 'bg-amber-50 text-amber-600'
    }

    return (
        <div className={`p-6 rounded-2xl border transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1 ${colorClasses[color] || colorClasses.blue}`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
                    <p className="text-3xl font-bold text-slate-800 tracking-tight">{value}</p>
                </div>
                <div className={`p-3.5 rounded-2xl ${iconBgClasses[color] || iconBgClasses.blue}`}>
                    {Icon && <Icon size={24} strokeWidth={2} />}
                </div>
            </div>
        </div>
    )
}

export default DashboardCard
