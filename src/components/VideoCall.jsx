import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { SkipForward, Eye, Video, VideoOff, Mic, MicOff } from 'lucide-react';
import DailyIframe from '@daily-co/daily-js';

const BLUR_DURATION = 60; // 60 seconds
const REVEAL_ENABLED_AT = 45; // Enable reveal button at 45 seconds

const VideoCall = ({ roomId, onNext, partnerName, displayName }) => {
  const [callObject, setCallObject] = useState(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [partnerDisconnected, setPartnerDisconnected] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Framer Motion blur animation
  const blurValue = useMotionValue(30);
  const blurFilter = useTransform(blurValue, (value) => `blur(${value}px)`);

  useEffect(() => {
    // Animate blur from 30px to 0px over BLUR_DURATION seconds
    const controls = animate(blurValue, 0, {
      duration: BLUR_DURATION,
      ease: 'easeInOut',
    });

    return () => controls.stop();
  }, [blurValue]);

  useEffect(() => {
    // Timer for elapsed time
    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    initializeCall();

    return () => {
      if (callObject) {
        callObject.destroy();
      }
    };
  }, [roomId]);

  const initializeCall = async () => {
    try {
      // Create Daily call object
      // Note: You'll need a Daily.co room URL. For production, create rooms via their API
      // For now, we'll use a simple room name pattern
      const dailyRoomUrl = `https://fade.daily.co/${roomId}`;

      const daily = DailyIframe.createCallObject({
        audioSource: true,
        videoSource: true,
      });

      setCallObject(daily);

      // Event listeners
      daily.on('joined-meeting', handleJoinedMeeting);
      daily.on('participant-joined', handleParticipantJoined);
      daily.on('participant-updated', handleParticipantUpdated);
      daily.on('participant-left', handleParticipantLeft);
      daily.on('error', handleError);
      daily.on('camera-error', handleCameraError);

      // Join the call
      await daily.join({ url: dailyRoomUrl });

    } catch (error) {
      console.error('Error initializing call:', error);
      if (error.message?.includes('permission')) {
        setPermissionDenied(true);
      }
    }
  };

  const handleJoinedMeeting = (event) => {
    // Attach local video
    if (localVideoRef.current && event?.participants?.local) {
      const localParticipant = event.participants.local;
      if (localParticipant.video) {
        localVideoRef.current.srcObject = new MediaStream([
          localParticipant.videoTrack,
        ]);
      }
    }
  };

  const handleParticipantJoined = (event) => {
    console.log('Participant joined:', event);
  };

  const handleParticipantUpdated = (event) => {
    // Update remote video
    if (remoteVideoRef.current && event.participant && !event.participant.local) {
      if (event.participant.video && event.participant.videoTrack) {
        remoteVideoRef.current.srcObject = new MediaStream([
          event.participant.videoTrack,
        ]);
      }
    }
  };

  const handleParticipantLeft = (event) => {
    if (!event.participant.local) {
      setPartnerDisconnected(true);
      // Auto-search for new match after 3 seconds
      setTimeout(() => {
        handleNext();
      }, 3000);
    }
  };

  const handleError = (error) => {
    console.error('Daily error:', error);
  };

  const handleCameraError = (error) => {
    console.error('Camera error:', error);
    setPermissionDenied(true);
  };

  const handleNext = () => {
    if (callObject) {
      callObject.leave();
      callObject.destroy();
    }
    onNext();
  };

  const handleReveal = () => {
    setIsRevealed(true);
    // Instantly set blur to 0
    blurValue.set(0);
  };

  const toggleVideo = async () => {
    if (callObject) {
      await callObject.setLocalVideo(!isVideoEnabled);
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  const toggleAudio = async () => {
    if (callObject) {
      await callObject.setLocalAudio(!isAudioEnabled);
      setIsAudioEnabled(!isAudioEnabled);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const revealProgress = Math.min((elapsed / BLUR_DURATION) * 100, 100);
  const canReveal = elapsed >= REVEAL_ENABLED_AT && !isRevealed;

  // Permission denied modal
  if (permissionDenied) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gray-900 border border-red-500 rounded-2xl p-8 max-w-md text-center space-y-4"
        >
          <VideoOff className="w-16 h-16 text-red-500 mx-auto" />
          <h2 className="text-2xl font-semibold">Camera Permission Required</h2>
          <p className="text-gray-400">
            Fade needs access to your camera and microphone to work. Please enable permissions and try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-neon-blurple rounded-xl hover:bg-purple-600 transition-colors"
          >
            Retry
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cyber-black">
      {/* Partner disconnected banner */}
      {partnerDisconnected && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50
                   bg-red-500/90 px-6 py-3 rounded-xl backdrop-blur-sm"
        >
          <p className="font-semibold">Partner disconnected. Finding new match...</p>
        </motion.div>
      )}

      {/* Main video container */}
      <div className="flex-1 relative">
        {/* Remote video (partner) - with blur effect */}
        <motion.video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          style={{
            filter: isRevealed ? 'blur(0px)' : blurFilter,
          }}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
        />

        {/* Local video (self) - small overlay */}
        <div className="absolute top-4 right-4 w-32 h-40 sm:w-40 sm:h-52 rounded-2xl overflow-hidden
                      border-2 border-gray-700 shadow-2xl">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        </div>

        {/* Top bar with partner name and timer */}
        <div className="absolute top-4 left-4 right-48 sm:right-56 z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/50 backdrop-blur-md rounded-xl px-4 py-3 flex items-center justify-between"
          >
            <div>
              <p className="text-sm text-gray-400">Connected with</p>
              <p className="font-semibold">{partnerName || 'Anonymous'}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Time</p>
              <p className="font-mono font-semibold">{formatTime(elapsed)}</p>
            </div>
          </motion.div>
        </div>

        {/* Reveal progress indicator */}
        <div className="absolute bottom-32 left-0 right-0 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-md mx-auto space-y-2"
          >
            <div className="flex justify-between text-sm text-gray-400">
              <span>Revealing...</span>
              <span>{Math.round(revealProgress)}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-neon-blurple to-purple-400"
                initial={{ width: '0%' }}
                animate={{ width: `${revealProgress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="p-4 sm:p-6 bg-gradient-to-t from-black via-black/90 to-transparent">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-center space-x-3 sm:space-x-4">
            {/* Video toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleVideo}
              className={`p-4 rounded-full transition-colors ${
                isVideoEnabled
                  ? 'bg-gray-800 hover:bg-gray-700'
                  : 'bg-red-500 hover:bg-red-600'
              }`}
            >
              {isVideoEnabled ? (
                <Video className="w-6 h-6" />
              ) : (
                <VideoOff className="w-6 h-6" />
              )}
            </motion.button>

            {/* Audio toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleAudio}
              className={`p-4 rounded-full transition-colors ${
                isAudioEnabled
                  ? 'bg-gray-800 hover:bg-gray-700'
                  : 'bg-red-500 hover:bg-red-600'
              }`}
            >
              {isAudioEnabled ? (
                <Mic className="w-6 h-6" />
              ) : (
                <MicOff className="w-6 h-6" />
              )}
            </motion.button>

            {/* Reveal button */}
            <motion.button
              whileHover={{ scale: canReveal ? 1.1 : 1 }}
              whileTap={{ scale: canReveal ? 0.9 : 1 }}
              onClick={handleReveal}
              disabled={!canReveal}
              className={`px-6 py-4 rounded-full font-semibold transition-all ${
                canReveal
                  ? 'bg-neon-blurple hover:bg-purple-600 button-glow cursor-pointer'
                  : 'bg-gray-800 text-gray-600 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5" />
                <span>Reveal</span>
              </div>
            </motion.button>

            {/* Next button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleNext}
              className="p-4 rounded-full bg-red-500 hover:bg-red-600 transition-colors"
            >
              <SkipForward className="w-6 h-6" />
            </motion.button>
          </div>

          <p className="text-center text-xs text-gray-500 mt-4">
            {canReveal
              ? 'You can now reveal instantly'
              : `Reveal available in ${REVEAL_ENABLED_AT - elapsed}s`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
