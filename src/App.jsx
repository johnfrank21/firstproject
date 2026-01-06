import { useState, useEffect } from 'react';
import Lobby from './components/Lobby';
import Searching from './components/Searching';
import VideoCall from './components/VideoCall';
import { joinQueue, subscribeToMatches, leaveQueue } from './services/matchingService';

// App states
const STATES = {
  LOBBY: 'lobby',
  SEARCHING: 'searching',
  IN_CALL: 'in_call',
};

function App() {
  const [appState, setAppState] = useState(STATES.LOBBY);
  const [userId] = useState(() => `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`);
  const [displayName, setDisplayName] = useState('');
  const [queueEntry, setQueueEntry] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [subscription, setSubscription] = useState(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
      if (queueEntry?.id) {
        leaveQueue(queueEntry.id);
      }
    };
  }, [subscription, queueEntry]);

  const handleFindMatch = async (name) => {
    setDisplayName(name);
    setAppState(STATES.SEARCHING);

    try {
      const entry = await joinQueue(userId, name);
      setQueueEntry(entry);

      // If already matched (instant match)
      if (entry.status === 'matched' && entry.room_id) {
        setMatchData(entry);
        setAppState(STATES.IN_CALL);
        return;
      }

      // Otherwise, subscribe to updates
      const sub = subscribeToMatches(entry.id, (updatedEntry) => {
        setMatchData(updatedEntry);
        setAppState(STATES.IN_CALL);
      });

      setSubscription(sub);
    } catch (error) {
      console.error('Error finding match:', error);
      alert('Failed to find match. Please try again.');
      setAppState(STATES.LOBBY);
    }
  };

  const handleCancelSearch = async () => {
    if (subscription) {
      subscription.unsubscribe();
      setSubscription(null);
    }

    if (queueEntry?.id) {
      await leaveQueue(queueEntry.id);
      setQueueEntry(null);
    }

    setAppState(STATES.LOBBY);
  };

  const handleNext = async () => {
    // Clean up current session
    if (subscription) {
      subscription.unsubscribe();
      setSubscription(null);
    }

    if (queueEntry?.id) {
      await leaveQueue(queueEntry.id);
      setQueueEntry(null);
    }

    setMatchData(null);

    // Immediately search for a new match
    setAppState(STATES.SEARCHING);
    handleFindMatch(displayName);
  };

  return (
    <div className="min-h-screen bg-cyber-black text-white">
      {appState === STATES.LOBBY && (
        <Lobby onFindMatch={handleFindMatch} />
      )}

      {appState === STATES.SEARCHING && (
        <Searching onCancel={handleCancelSearch} />
      )}

      {appState === STATES.IN_CALL && matchData && (
        <VideoCall
          roomId={matchData.room_id}
          partnerName={matchData.partnerName}
          displayName={displayName}
          onNext={handleNext}
        />
      )}
    </div>
  );
}

export default App;
