import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Video, Users } from 'lucide-react';
import { getOnlineCount } from '../services/matchingService';

const Lobby = ({ onFindMatch }) => {
  const [displayName, setDisplayName] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    // Fetch online count initially
    fetchOnlineCount();

    // Update online count every 10 seconds
    const interval = setInterval(fetchOnlineCount, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchOnlineCount = async () => {
    const count = await getOnlineCount();
    setOnlineCount(count);
  };

  const handleFindMatch = () => {
    if (!displayName.trim()) return;
    setIsSearching(true);
    onFindMatch(displayName.trim());
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && displayName.trim()) {
      handleFindMatch();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md space-y-8"
      >
        {/* Logo / Title */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 1,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          >
            <Video className="w-16 h-16 mx-auto text-neon-blurple" />
          </motion.div>

          <h1 className="text-6xl font-bold text-glow">
            Fade
          </h1>

          <p className="text-gray-400 text-sm">
            The modern, safe spin on Omegle
          </p>
        </div>

        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter your display name"
              disabled={isSearching}
              className="w-full px-6 py-4 bg-gray-900/50 border border-gray-800 rounded-xl
                       text-white placeholder-gray-500 focus:outline-none focus:border-neon-blurple
                       transition-colors duration-300 backdrop-blur-sm"
              maxLength={20}
            />
          </div>

          <motion.button
            onClick={handleFindMatch}
            disabled={!displayName.trim() || isSearching}
            whileHover={{ scale: displayName.trim() && !isSearching ? 1.05 : 1 }}
            whileTap={{ scale: displayName.trim() && !isSearching ? 0.95 : 1 }}
            className={`w-full py-5 rounded-xl font-semibold text-lg transition-all duration-300
                       ${displayName.trim() && !isSearching
                         ? 'bg-neon-blurple hover:bg-purple-600 button-glow cursor-pointer'
                         : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                       }`}
          >
            {isSearching ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-6 h-6 border-2 border-white border-t-transparent rounded-full mx-auto"
              />
            ) : (
              'Find Match'
            )}
          </motion.button>
        </div>

        {/* Online Status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center space-x-2 text-gray-400"
        >
          <Users className="w-4 h-4" />
          <span className="text-sm">
            {onlineCount} {onlineCount === 1 ? 'person' : 'people'} online
          </span>
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [1, 0.5, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-2 h-2 bg-green-500 rounded-full"
          />
        </motion.div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-600 pt-8">
          <p>Be respectful. Be safe. Be kind.</p>
          <p className="mt-1">Powered by Supabase & Daily.co</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Lobby;
