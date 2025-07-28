import React from 'react';
import { motion } from 'framer-motion';
import { 
  Stethoscope, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Users, 
  Heart, 
  Shield,
  Award,
  Target,
  Eye,
  Star
} from 'lucide-react';

const AboutUs = () => {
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

  const teamMembers = [
    {
      name: 'Dr. Sarah Johnson',
      role: 'Chief Medical Officer',
      image: 'SJ',
      description: 'Board-certified physician with 15+ years in digital health innovation.'
    },
    {
      name: 'Michael Chen',
      role: 'Chief Technology Officer',
      image: 'MC',
      description: 'AI specialist with expertise in healthcare technology and machine learning.'
    },
    {
      name: 'Dr. Emily Rodriguez',
      role: 'Head of Clinical Research',
      image: 'ER',
      description: 'Leading researcher in AI-assisted diagnosis and patient care optimization.'
    },
    {
      name: 'David Kim',
      role: 'Head of Product',
      image: 'DK',
      description: 'Product strategist focused on user experience and healthcare accessibility.'
    }
  ];

  const values = [
    {
      icon: Heart,
      title: 'Patient-Centered Care',
      description: 'Every feature we build puts patient wellbeing and accessibility at the forefront.'
    },
    {
      icon: Shield,
      title: 'Privacy & Security',
      description: 'We maintain the highest standards of data protection and medical privacy compliance.'
    },
    {
      icon: Award,
      title: 'Clinical Excellence',
      description: 'Our AI is trained on evidence-based medicine and validated by healthcare professionals.'
    },
    {
      icon: Users,
      title: 'Inclusive Healthcare',
      description: 'Making quality healthcare guidance accessible to everyone, regardless of location or background.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-12">
      {/* Header Section */}
      <motion.div 
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-primary-100 to-success-100 dark:from-primary-900/30 dark:to-success-900/30 text-primary-700 dark:text-primary-300 px-6 py-3 rounded-full text-sm font-medium mb-6">
          <Stethoscope className="h-5 w-5" />
          <span>About MediGuide</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-neutral-900 dark:text-white mb-6">
          Revolutionizing Healthcare with{' '}
          <span className="bg-gradient-to-r from-primary-600 via-purple-600 to-success-600 bg-clip-text text-transparent">
            AI Innovation
          </span>
        </h1>
        
        <p className="text-xl text-neutral-600 dark:text-neutral-300 max-w-3xl mx-auto leading-relaxed">
          MediGuide is your trusted AI-powered medical companion, providing instant health guidance, 
          symptom analysis, and seamless healthcare management to empower better health decisions.
        </p>
      </motion.div>

      {/* Mission & Vision */}
      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div 
          variants={itemVariants}
          className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-2xl p-8 border border-primary-200 dark:border-primary-800"
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-primary-600 p-3 rounded-xl">
              <Target className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Our Mission</h2>
          </div>
          <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
            To democratize healthcare access by providing intelligent, reliable, and personalized medical 
            guidance through cutting-edge AI technology. We believe everyone deserves immediate access to 
            quality healthcare information and support, regardless of their location or circumstances.
          </p>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="bg-gradient-to-br from-success-50 to-success-100 dark:from-success-900/20 dark:to-success-800/20 rounded-2xl p-8 border border-success-200 dark:border-success-800"
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-success-600 p-3 rounded-xl">
              <Eye className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Our Vision</h2>
          </div>
          <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
            To create a world where AI-powered healthcare assistance is seamlessly integrated into daily life, 
            enabling proactive health management, early intervention, and improved health outcomes for 
            individuals and communities worldwide.
          </p>
        </motion.div>
      </motion.div>

      {/* Company Story */}
      <motion.div 
        className="bg-white dark:bg-neutral-800 rounded-2xl p-8 shadow-xl border border-neutral-200 dark:border-neutral-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-6">Our Story</h2>
          <div className="space-y-6 text-neutral-600 dark:text-neutral-300 leading-relaxed">
            <p>
              Founded in 2023 by a team of healthcare professionals, AI researchers, and technology innovators, 
              MediGuide was born from a simple yet powerful vision: to bridge the gap between patients and 
              quality healthcare information using artificial intelligence.
            </p>
            <p>
              Our founders recognized that millions of people worldwide lack immediate access to medical guidance, 
              often leading to delayed care, unnecessary anxiety, or inappropriate self-treatment. By combining 
              advanced AI with evidence-based medicine, we've created a platform that provides reliable, 
              personalized health guidance available 24/7.
            </p>
            <p>
              Today, MediGuide serves over 50,000 active users, has facilitated more than 1 million health 
              conversations, and continues to evolve with the latest advances in medical AI and user experience design.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Core Values */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="text-center mb-12">
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-4">Our Core Values</h2>
          <p className="text-xl text-neutral-600 dark:text-neutral-300">
            The principles that guide everything we do
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700 hover:shadow-xl transition-all duration-300 text-center"
              >
                <div className="bg-gradient-to-br from-primary-100 to-success-100 dark:from-primary-900/30 dark:to-success-900/30 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-3">
                  {value.title}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-300 text-sm leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Team Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="text-center mb-12">
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-4">Meet Our Leadership Team</h2>
          <p className="text-xl text-neutral-600 dark:text-neutral-300">
            Experts in healthcare, technology, and innovation
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map((member, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700 hover:shadow-xl transition-all duration-300 text-center"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-success-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
                {member.image}
              </div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-1">
                {member.name}
              </h3>
              <p className="text-primary-600 dark:text-primary-400 font-medium mb-3">
                {member.role}
              </p>
              <p className="text-neutral-600 dark:text-neutral-300 text-sm leading-relaxed">
                {member.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Contact Information */}
      <motion.div 
        className="bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl p-8 text-white shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Get in Touch</h2>
            <p className="text-xl opacity-90 mb-6">
              Have questions about MediGuide? We'd love to hear from you.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">MediGuide Health Technologies</p>
                  <p className="opacity-90">123 Innovation Drive, Suite 400</p>
                  <p className="opacity-90">San Francisco, CA 94105</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Phone</p>
                  <p className="opacity-90">+1 (555) 123-MEDI (6334)</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Email</p>
                  <p className="opacity-90">contact@mediguide.com</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Support Hours</p>
                  <p className="opacity-90">24/7 AI Support</p>
                  <p className="opacity-90">Human Support: Mon-Fri 9AM-6PM PST</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Quick Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">50K+</div>
                <div className="text-sm opacity-90">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">1M+</div>
                <div className="text-sm opacity-90">Conversations</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">4.9</div>
                <div className="text-sm opacity-90">User Rating</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">24/7</div>
                <div className="text-sm opacity-90">Availability</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Map Section */}
      <motion.div 
        className="bg-white dark:bg-neutral-800 rounded-2xl p-8 shadow-xl border border-neutral-200 dark:border-neutral-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6 text-center">
          Visit Our Headquarters
        </h3>
        
        <div className="bg-neutral-100 dark:bg-neutral-700 rounded-xl h-64 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400 font-medium">
              Interactive Map Coming Soon
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-2">
              123 Innovation Drive, Suite 400<br />
              San Francisco, CA 94105
            </p>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-neutral-600 dark:text-neutral-300">
            Located in the heart of San Francisco's innovation district, our office is easily accessible 
            by public transportation and offers visitor parking.
          </p>
        </div>
      </motion.div>

      {/* Certifications & Compliance */}
      <motion.div 
        className="bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4">
            Certifications & Compliance
          </h3>
          <p className="text-neutral-600 dark:text-neutral-300">
            We maintain the highest standards of security, privacy, and medical compliance
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 text-center shadow-lg border border-neutral-200 dark:border-neutral-700">
            <div className="bg-blue-100 dark:bg-blue-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h4 className="font-bold text-neutral-900 dark:text-white mb-2">HIPAA Compliant</h4>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              Full compliance with healthcare privacy regulations
            </p>
          </div>
          
          <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 text-center shadow-lg border border-neutral-200 dark:border-neutral-700">
            <div className="bg-green-100 dark:bg-green-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="font-bold text-neutral-900 dark:text-white mb-2">ISO 27001</h4>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              International security management standards
            </p>
          </div>
          
          <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 text-center shadow-lg border border-neutral-200 dark:border-neutral-700">
            <div className="bg-purple-100 dark:bg-purple-900/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
            <h4 className="font-bold text-neutral-900 dark:text-white mb-2">SOC 2 Type II</h4>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              Audited security and availability controls
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AboutUs;