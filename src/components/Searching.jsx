import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const Searching = ({ onCancel }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center space-y-8"
      >
        {/* Animated loader */}
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <Loader2 className="w-16 h-16 text-neon-blurple mx-auto" />
        </motion.div>

        {/* Status text */}
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Finding your match...</h2>
          <motion.p
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="text-gray-400"
          >
            This usually takes just a few seconds
          </motion.p>
        </div>

        {/* Cancel button */}
        <motion.button
          onClick={onCancel}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl
                   transition-colors duration-300"
        >
          Cancel
        </motion.button>

        {/* Animated dots */}
        <div className="flex justify-center space-x-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className="w-2 h-2 bg-neon-blurple rounded-full"
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Searching;
