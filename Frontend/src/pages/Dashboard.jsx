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
      color: 'from-primary to-primary',
      bgColor: 'bg-primary/10 dark:bg-primary/20'
    },

    {
      title: 'Book Appointment',
      description: 'Schedule with a healthcare provider',
      icon: Calendar,
      link: '/appointments',
      color: 'from-accent to-accent',
      bgColor: 'bg-accent/10 dark:bg-accent/20'
    },
    {
      title: 'Manage Reminders',
      description: 'Set up medication reminders',
      icon: Pill,
      link: '/reminders',
      color: 'from-primary to-primary',
      bgColor: 'bg-primary/10 dark:bg-primary/20'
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
      gradient: 'bg-gradient-to-br from-zenith-teal to-lavender-blue',
      hoverGradient: 'hover:from-zenith-teal/80 hover:to-lavender-blue/80',
      iconBg: 'bg-zenith-teal/20 dark:bg-zenith-teal/30 backdrop-blur-sm',
      link: '/reminders',
      subtitle: '2 active today'
    },
    {
      title: 'Upcoming Appointments',
      value: stats.upcomingAppointments.toString(),
      growth: 8.3,
      icon: Calendar,
      gradient: 'bg-gradient-to-br from-lavender-blue to-zenith-teal',
      hoverGradient: 'hover:from-lavender-blue/80 hover:to-zenith-teal/80',
      iconBg: 'bg-lavender-blue/20 dark:bg-lavender-blue/30 backdrop-blur-sm',
      link: '/appointment-history',
      subtitle: 'Next: Tomorrow 2PM'
    },
    {
      title: 'Last Chat Activity',
      value: stats.lastChatActivity,
      growth: 15.2,
      icon: MessageCircle,
      gradient: 'bg-gradient-to-br from-zenith-teal to-accent',
      hoverGradient: 'hover:from-zenith-teal/80 hover:to-accent/80',
      iconBg: 'bg-zenith-teal/20 dark:bg-zenith-teal/30 backdrop-blur-sm',
      link: '/chat-history',
      subtitle: 'AI available 24/7'
    },
    {
      title: 'Health Score',
      value: `${stats.healthScore}%`,
      growth: 5.1,
      icon: Heart,
      gradient: 'bg-gradient-to-br from-accent to-zenith-teal',
      hoverGradient: 'hover:from-accent/80 hover:to-zenith-teal/80',
      iconBg: 'bg-accent/20 dark:bg-accent/30 backdrop-blur-sm',
      link: '/profile',
      subtitle: 'Excellent'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-10 bg-neutral-100 min-h-screen px-4 md:px-8 py-8">
      {/* Welcome Header */}
      <motion.div 
        className="bg-primary rounded-2xl px-6 md:px-12 py-8 text-white shadow-lg relative overflow-hidden border border-primary"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              {getGreeting()}, {user?.name}! 👋
            </h1>
            <p className="text-base md:text-lg text-neutral-100 mb-2">
              Welcome back to your health dashboard
            </p>
          </div>
          <div className="hidden md:block">
            <div className="bg-white rounded-xl p-4 border border-neutral-200 shadow">
              <Heart className="h-12 w-12 text-accent animate-pulse-soft" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview - Now with Attractive Gradient Colors */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8"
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
                className={`group block bg-white rounded-2xl p-6 shadow hover:shadow-lg hover:scale-105 transition duration-300 ease-in-out cursor-pointer text-neutral-900 border border-neutral-200 relative overflow-hidden`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-neutral-100 group-hover:scale-110 transition-transform duration-300 border border-neutral-200">
                    <Icon className="h-6 w-6 text-accent" />
                  </div>
                  <div className="flex items-center space-x-1 text-xs font-medium bg-neutral-100 px-2 py-1 rounded-full text-primary">
                    <TrendIcon className="h-3 w-3 text-accent" />
                    <span>{Math.abs(stat.growth)}%</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-base font-bold text-primary mb-1 group-hover:text-accent transition-colors duration-300">
                    {stat.title}
                  </p>
                  <p className="text-2xl md:text-3xl font-bold text-neutral-900 mb-2">
                    {stat.value}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-1 rounded-full">
                      {stat.subtitle}
                    </span>
                    <ArrowRight className="h-4 w-4 text-accent group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" />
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
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow border border-neutral-200 flex flex-col gap-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-primary">Quick Actions</h2>
              <Plus className="h-5 w-5 text-accent" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <motion.div key={index} variants={itemVariants}>
                    <Link
                      to={action.link}
                      className="group block p-4 rounded-xl border border-neutral-200 hover:border-accent transition duration-300 ease-in-out hover:shadow-lg hover:scale-105 bg-neutral-100"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-xl ${action.bgColor} group-hover:bg-primary/10 group-hover:scale-110 transition-transform duration-300 border border-neutral-200 bg-neutral-100"`}>
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-primary group-hover:text-accent transition-colors duration-300">
                            {action.title}
                          </h3>
                          <p className="text-base text-neutral-700">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-accent group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" />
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
          <div className="bg-neutral-100 rounded-2xl p-4 md:p-6 shadow border-l-4 border-primary flex flex-col gap-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-primary">Recent Activity</h2>
              <Link 
                to="/chat-history" 
                className="text-sm text-accent hover:text-primary font-medium"
              >
                View All
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-xl bg-white hover:bg-neutral-100 transition-colors duration-300 border-l-4 border-primary">
                    <div className="bg-accent/20 p-2 rounded-xl border border-neutral-200">
                      <Icon className={`h-4 w-4 text-accent`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-medium text-neutral-900 truncate">
                        {activity.title}
                      </p>
                      <p className="text-sm text-neutral-500">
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
        className="bg-white rounded-2xl p-4 md:p-6 border border-neutral-200 shadow"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-accent/20 p-2 rounded-xl border border-neutral-200">
            <Heart className="h-5 w-5 text-accent" />
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-primary">Today's Health Tip</h3>
        </div>
        <p className="text-base text-neutral-700">
          Remember to stay hydrated! Aim for 8 glasses of water throughout the day to maintain optimal health and energy levels.
        </p>
      </motion.div>
    </div>
  );
};

export default Dashboard;