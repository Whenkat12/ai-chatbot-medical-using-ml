import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
  Users, 
  MessageCircle, 
  Calendar, 
  Activity, 
  TrendingUp, 
  TrendingDown,
  Clock,
  Shield,
  Heart,
  Zap
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 12547,
    totalChats: 89234,
    totalAppointments: 3456,
    activeUsers: 2341,
    userGrowth: 12.5,
    chatGrowth: 8.3,
    appointmentGrowth: -2.1,
    activeGrowth: 15.2
  });

  const [timeRange, setTimeRange] = useState('7d');

  // Mock data for charts
  const userActivityData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Active Users',
        data: [1200, 1900, 3000, 2500, 2200, 3200, 2800],
        borderColor: 'rgb(13, 110, 253)',
        backgroundColor: 'rgba(13, 110, 253, 0.1)',
        tension: 0.4,
      },
      {
        label: 'New Registrations',
        data: [200, 300, 450, 350, 280, 420, 380],
        borderColor: 'rgb(29, 191, 115)',
        backgroundColor: 'rgba(29, 191, 115, 0.1)',
        tension: 0.4,
      }
    ],
  };

  const chatVolumeData = {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    datasets: [
      {
        label: 'Chat Messages',
        data: [120, 80, 450, 680, 520, 340],
        backgroundColor: 'rgba(13, 110, 253, 0.8)',
        borderColor: 'rgb(13, 110, 253)',
        borderWidth: 1,
      }
    ],
  };

  const featureUsageData = {
    labels: ['Chat', 'Symptoms', 'Appointments', 'Reminders', 'Profile'],
    datasets: [
      {
        data: [45, 25, 15, 10, 5],
        backgroundColor: [
          'rgba(13, 110, 253, 0.8)',
          'rgba(29, 191, 115, 0.8)',
          'rgba(147, 51, 234, 0.8)',
          'rgba(6, 182, 212, 0.8)',
          'rgba(255, 212, 59, 0.8)',
        ],
        borderColor: [
          'rgb(13, 110, 253)',
          'rgb(29, 191, 115)',
          'rgb(147, 51, 234)',
          'rgb(6, 182, 212)',
          'rgb(255, 212, 59)',
        ],
        borderWidth: 2,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      growth: stats.userGrowth,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Chat Sessions',
      value: stats.totalChats.toLocaleString(),
      growth: stats.chatGrowth,
      icon: MessageCircle,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'Appointments',
      value: stats.totalAppointments.toLocaleString(),
      growth: stats.appointmentGrowth,
      icon: Calendar,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers.toLocaleString(),
      growth: stats.activeGrowth,
      icon: Activity,
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-teal-50 dark:bg-teal-900/20'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-primary to-success-500 rounded-2xl p-8 text-white shadow-xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Admin Dashboard 📊
            </h1>
            <p className="text-xl opacity-90">
              Monitor platform performance and user engagement
            </p>
          </div>
          <div className="hidden md:block">
            <div className="bg-neutral-100/20 backdrop-blur-sm rounded-xl p-4">
              <Shield className="h-12 w-12 text-white animate-pulse-soft" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Time Range Selector */}
      <motion.div 
        className="bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Analytics Overview</h2>
          <div className="flex space-x-2">
            {['24h', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  timeRange === range
                    ? 'bg-primary text-white shadow-lg'
                    : 'bg-neutral-200 dark:bg-neutral-700 text-subtleAccent dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const isPositive = stat.growth > 0;
          const TrendIcon = isPositive ? TrendingUp : TrendingDown;
          
          return (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20">
                  <Icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className={`flex items-center space-x-1 text-sm font-medium ${
                  isPositive ? 'text-success dark:text-success-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  <TrendIcon className="h-4 w-4" />
                  <span>{Math.abs(stat.growth)}%</span>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-subtleAccent dark:text-neutral-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-neutral-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User Activity Chart */}
        <motion.div 
          className="bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">User Activity</h3>
            <div className="flex items-center space-x-2 text-sm text-subtleAccent dark:text-neutral-400">
              <Clock className="h-4 w-4" />
              <span>Last 7 days</span>
            </div>
          </div>
          <div className="h-64">
            <Line data={userActivityData} options={chartOptions} />
          </div>
        </motion.div>

        {/* Chat Volume Chart */}
        <motion.div 
          className="bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Chat Volume by Hour</h3>
            <div className="flex items-center space-x-2 text-sm text-subtleAccent dark:text-neutral-400">
              <Zap className="h-4 w-4" />
              <span>Today</span>
            </div>
          </div>
          <div className="h-64">
            <Bar data={chatVolumeData} options={chartOptions} />
          </div>
        </motion.div>
      </div>

      {/* Feature Usage and System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Feature Usage */}
        <motion.div 
          className="lg:col-span-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-6">Feature Usage</h3>
          <div className="h-64">
            <Doughnut data={featureUsageData} options={doughnutOptions} />
          </div>
        </motion.div>

        {/* System Health */}
        <motion.div 
          className="lg:col-span-2 bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-6">System Health</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: 'API Response Time', value: '120ms', status: 'excellent', color: 'green' },
              { label: 'Server Uptime', value: '99.9%', status: 'excellent', color: 'green' },
              { label: 'Database Performance', value: '95%', status: 'good', color: 'blue' },
              { label: 'Error Rate', value: '0.1%', status: 'excellent', color: 'green' },
              { label: 'Active Connections', value: '2,341', status: 'normal', color: 'blue' },
              { label: 'Memory Usage', value: '68%', status: 'normal', color: 'yellow' }
            ].map((metric, index) => (
              <div key={index} className="bg-neutral-200 dark:bg-neutral-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-subtleAccent dark:text-neutral-400">
                    {metric.label}
                  </span>
                  <div className={`w-3 h-3 rounded-full ${
                    metric.color === 'green' ? 'bg-green-500' :
                    metric.color === 'blue' ? 'bg-blue-500' :
                    metric.color === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                </div>
                <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                  {metric.value}
                </div>
                <div className="text-xs text-subtleAccent dark:text-neutral-400 capitalize">
                  {metric.status}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div 
        className="bg-neutral-100 dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-6">Recent System Activity</h3>
        
        <div className="space-y-4">
          {[
            { time: '2 minutes ago', event: 'New user registration: john.doe@email.com', type: 'user' },
            { time: '5 minutes ago', event: 'High chat volume detected in symptom checker', type: 'alert' },
            { time: '12 minutes ago', event: 'Appointment booked: Dr. Johnson - Tomorrow 2PM', type: 'appointment' },
            { time: '18 minutes ago', event: 'System backup completed successfully', type: 'system' },
            { time: '25 minutes ago', event: 'New medication reminder created', type: 'reminder' }
          ].map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors duration-200">
              <div className={`w-2 h-2 rounded-full mt-2 ${
                activity.type === 'user' ? 'bg-blue-500' :
                activity.type === 'alert' ? 'bg-yellow-500' :
                activity.type === 'appointment' ? 'bg-purple-500' :
                activity.type === 'system' ? 'bg-green-500' : 'bg-teal-500'
              }`}></div>
              <div className="flex-1">
            <p className="text-sm text-neutral-900 dark:text-white">{activity.event}</p>
            <p className="text-xs text-subtleAccent dark:text-neutral-400">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;