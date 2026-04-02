import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaSpinner, FaMicrophoneAlt } from 'react-icons/fa';
import { IoIosSend } from "react-icons/io";
import { useNavigate } from 'react-router-dom';

const BG_IMAGE = "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2940&auto=format&fit=crop";

const PHRASES = [
  "Real Skills. Real Projects.",
  "Your Career Launchpad.",
  "Personalized AI Mentorship."
];

const HeroSection = () => {
  const [chatInput, setChatInput] = useState('');
  const [typingPhrase, setTypingPhrase] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  
  const navigate = useNavigate();
  const recognitionRef = useRef(null);

  // --- Speech Recognition Logic ---
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Web Speech API is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setChatInput(transcript);
      // Auto-submit after voice input
      handleNavigation(transcript);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  // --- Dynamic Typing Effect ---
  useEffect(() => {
    let charIndex = 0;
    const currentPhrase = PHRASES[phraseIndex];
    
    const typingInterval = setInterval(() => {
      setTypingPhrase(currentPhrase.slice(0, charIndex + 1));
      charIndex++;

      if (charIndex === currentPhrase.length) {
        clearInterval(typingInterval);
        setTimeout(() => {
          setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
        }, 2000);
      }
    }, 100);

    return () => clearInterval(typingInterval);
  }, [phraseIndex]);

  // --- Navigation Handler ---
  const handleNavigation = useCallback((query) => {
    const finalQuery = query || chatInput;
    if (!finalQuery.trim()) return;
    navigate('/aiguide', { state: { initialQuery: finalQuery } });
  }, [chatInput, navigate]);

  const onChatSubmit = (e) => {
    e.preventDefault();
    handleNavigation();
  };

  // --- Animation Variants ---
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.2, delayChildren: 0.3 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <motion.section
      className="relative min-h-[80vh] flex items-center justify-center py-16 px-4 overflow-hidden"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Background with Overlay */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{ backgroundImage: `url(${BG_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-blue-900/60 dark:bg-gray-950/80 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Badge */}
        <motion.div variants={itemVariants} className="flex justify-center mb-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-white">
            <FaRobot className="text-blue-400" />
            <span className="text-sm font-medium tracking-wide uppercase">Next-Gen Education</span>
          </div>
        </motion.div>

        {/* Headings */}
        <motion.h1 variants={itemVariants} className="text-4xl md:text-7xl font-bold text-white mb-4">
          Learn. Build. Become <br /> 
          <span className="text-blue-400">Future Ready</span>
        </motion.h1>

        <motion.div variants={itemVariants} className="h-12 md:h-16">
          <h2 className="text-2xl md:text-4xl font-mono text-green-400">
            {typingPhrase}<span className="animate-pulse">|</span>
          </h2>
        </motion.div>

        <motion.p variants={itemVariants} className="text-gray-200 text-lg md:text-xl max-w-2xl mx-auto mb-10">
          Gain real-world skills through AI-powered roadmaps and industry projects. 
          No degree required, just pure talent.
        </motion.p>

        {/* Interactive Chat Input */}
        <motion.div variants={itemVariants} className="max-w-2xl mx-auto">
          <form 
            onSubmit={onChatSubmit}
            className="flex items-center p-2 bg-black/40 rounded-2xl shadow-2xl"
          >
            <div className="relative flex-grow flex items-center">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="What do you want to learn?"
                className="w-full pl-4 pr-10 py-3 text-gray-200 focus:outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={startListening}
                disabled={isListening}
                className={`absolute right-2 transition-colors ${isListening ? 'text-blue-500' : 'text-gray-400 hover:text-blue-600'}`}
              >
                {isListening ? <FaSpinner className="animate-spin" size={20} /> : <FaMicrophoneAlt size={20} />}
              </button>
            </div>
            
            <button
              type="submit"
              className="ml-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 font-bold transition-all transform hover:scale-105"
            >
              <IoIosSend size={22} />
              <span className="hidden sm:inline">Explore</span>
            </button>
          </form>
        </motion.div>

        {/* Stats Section */}
        <motion.div 
          variants={itemVariants}
          className="mt-16 flex flex-wrap justify-center gap-8 border-t border-white/10 pt-10"
        >
          {[
            { label: "100%", sub: "Open Source" },
            { label: "AI", sub: "Roadmaps" },
            { label: "Pro", sub: "Skill Validation" }
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl font-bold text-green-400">{stat.label}</div>
              <div className="text-sm text-gray-300 uppercase tracking-widest">{stat.sub}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default HeroSection;