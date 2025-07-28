import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MessageCircle, 
  Calendar, 
  Pill, 
  Activity, 
  Clock, 
  TrendingUp,
  Heart,
  Bell,
  ArrowRight,
  Plus,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalReminders: 3,
    upcomingAppointments: 2,
    lastChatActivity: '2 hours ago',
    healthScore: 85
  });

  const [recentActivity, setRecentActivity] = useState([
    {
      id: 1,
      type: 'chat',
      title: 'Discussed headache symptoms',
      time: '2 hours ago',
      icon: MessageCircle,
      color: 'text-blue-600'
    },
    {
      id: 2,
      type: 'reminder',
      title: 'Took Vitamin D supplement',
      time: '4 hours ago',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      id: 3,
      type: 'appointment',
      title: 'Scheduled checkup with Dr. Johnson',
      time: '1 day ago',
      icon: Calendar,
      color: 'text-purple-600'
    }
  ]);

  const quickActions = [
    {
      title: 'Start Chat',
      description: 'Ask MediGuide about your health',
      icon: MessageCircle,
      link: '/chat',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Check Symptoms',
      description: 'Analyze your current symptoms',
      icon: Activity,
      link: '/symptoms',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'Book Appointment',
      description: 'Schedule with a healthcare provider',
      icon: Calendar,
      link: '/appointments',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Manage Reminders',
      description: 'Set up medication reminders',
      icon: Pill,
      link: '/reminders',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-teal-50 dark:bg-teal-900/20'
    }
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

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

  // Define clickable stat cards with attractive gradient backgrounds
  const statCards = [
    {
      title: 'Total Reminders',
      value: stats.totalReminders.toString(),
      growth: 12.5,
      icon: Pill,
      gradient: 'bg-gradient-to-br from-teal-400 via-teal-500 to-cyan-600',
      hoverGradient: 'hover:from-teal-500 hover:via-teal-600 hover:to-cyan-700',
      iconBg: 'bg-white/20 backdrop-blur-sm',
      link: '/reminders',
      subtitle: '2 active today'
    },
    {
      title: 'Upcoming Appointments',
      value: stats.upcomingAppointments.toString(),
      growth: 8.3,
      icon: Calendar,
      gradient: 'bg-gradient-to-br from-purple-400 via-purple-500 to-indigo-600',
      hoverGradient: 'hover:from-purple-500 hover:via-purple-600 hover:to-indigo-700',
      iconBg: 'bg-white/20 backdrop-blur-sm',
      link: '/appointment-history',
      subtitle: 'Next: Tomorrow 2PM'
    },
    {
      title: 'Last Chat Activity',
      value: stats.lastChatActivity,
      growth: 15.2,
      icon: MessageCircle,
      gradient: 'bg-gradient-to-br from-blue-400 via-blue-500 to-sky-600',
      hoverGradient: 'hover:from-blue-500 hover:via-blue-600 hover:to-sky-700',
      iconBg: 'bg-white/20 backdrop-blur-sm',
      link: '/chat-history',
      subtitle: 'AI available 24/7'
    },
    {
      title: 'Health Score',
      value: `${stats.healthScore}%`,
      growth: 5.1,
      icon: Heart,
      gradient: 'bg-gradient-to-br from-emerald-400 via-green-500 to-teal-600',
      hoverGradient: 'hover:from-emerald-500 hover:via-green-600 hover:to-teal-700',
      iconBg: 'bg-white/20 backdrop-blur-sm',
      link: '/profile',
      subtitle: 'Excellent'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Welcome Header */}
      <motion.div 
        className="bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl p-8 text-white shadow-xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {getGreeting()}, {user?.name}! 👋
            </h1>
            <p className="text-xl opacity-90">
              Welcome back to your health dashboard
            </p>
          </div>
          <div className="hidden md:block">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
              <Heart className="h-12 w-12 text-white animate-pulse-soft" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview - Now with Attractive Gradient Colors */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const isPositive = stat.growth > 0;
          const TrendIcon = isPositive ? TrendingUp : TrendingUp;
          
          return (
            <motion.div key={index} variants={itemVariants}>
              <Link
                to={stat.link}
                className={`group block ${stat.gradient} ${stat.hoverGradient} rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer text-white border border-white/20 hover:border-white/30`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className={`flex items-center space-x-1 text-sm font-medium bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full`}>
                    <TrendIcon className="h-3 w-3" />
                    <span>{Math.abs(stat.growth)}%</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-white/80 mb-1 group-hover:text-white transition-colors duration-200">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-white mb-2">
                    {stat.value}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/70 bg-white/10 backdrop-blur-sm px-2 py-1 rounded-full">
                      {stat.subtitle}
                    </span>
                    <ArrowRight className="h-4 w-4 text-white/70 group-hover:text-white group-hover:translate-x-1 transition-all duration-200" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <motion.div 
          className="lg:col-span-2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Quick Actions</h2>
              <Plus className="h-5 w-5 text-neutral-400" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <motion.div key={index} variants={itemVariants}>
                    <Link
                      to={action.link}
                      className="group block p-4 rounded-xl border-2 border-neutral-200 dark:border-neutral-700 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-300 hover:shadow-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-xl ${action.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-neutral-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
                            {action.title}
                          </h3>
                          <p className="text-sm text-neutral-600 dark:text-neutral-400">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 group-hover:translate-x-1 transition-all duration-200" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          className="lg:col-span-1"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Recent Activity</h2>
              <Link 
                to="/chat-history" 
                className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
              >
                View All
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors duration-200">
                    <div className="bg-neutral-100 dark:bg-neutral-700 p-2 rounded-lg">
                      <Icon className={`h-4 w-4 ${activity.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Health Tips */}
      <motion.div 
        className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg">
            <Heart className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Today's Health Tip</h3>
        </div>
        <p className="text-neutral-700 dark:text-neutral-300">
          Remember to stay hydrated! Aim for 8 glasses of water throughout the day to maintain optimal health and energy levels.
        </p>
      </motion.div>
    </div>
  );
};

export default Dashboard;