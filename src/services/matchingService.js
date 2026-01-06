import { supabase } from '../lib/supabase';

/**
 * Generate a unique room ID for matched users
 */
const generateRoomId = () => {
  return `fade-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Add user to the match queue
 * @param {string} userId - Unique user identifier
 * @param {string} displayName - User's display name
 * @returns {Promise<object>} The created queue entry
 */
export const joinQueue = async (userId, displayName) => {
  try {
    // First, check if there's a waiting user
    const { data: waitingUsers, error: fetchError } = await supabase
      .from('match_queue')
      .select('*')
      .eq('status', 'waiting')
      .neq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(1);

    if (fetchError) throw fetchError;

    // If there's a waiting user, match with them immediately
    if (waitingUsers && waitingUsers.length > 0) {
      const partner = waitingUsers[0];
      const roomId = generateRoomId();

      // Create our entry as matched
      const { data: myEntry, error: insertError } = await supabase
        .from('match_queue')
        .insert({
          user_id: userId,
          display_name: displayName,
          status: 'matched',
          room_id: roomId,
          matched_with: partner.id,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Update partner's status
      const { error: updateError } = await supabase
        .from('match_queue')
        .update({
          status: 'matched',
          room_id: roomId,
          matched_with: myEntry.id,
        })
        .eq('id', partner.id);

      if (updateError) throw updateError;

      return { ...myEntry, partnerName: partner.display_name };
    }

    // No waiting users, add ourselves to the queue
    const { data: newEntry, error: insertError } = await supabase
      .from('match_queue')
      .insert({
        user_id: userId,
        display_name: displayName,
        status: 'waiting',
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return newEntry;
  } catch (error) {
    console.error('Error joining queue:', error);
    throw error;
  }
};

/**
 * Subscribe to match updates for a specific queue entry
 * @param {string} queueId - The queue entry ID to watch
 * @param {function} onMatch - Callback when matched
 * @returns {object} Subscription object
 */
export const subscribeToMatches = (queueId, onMatch) => {
  const subscription = supabase
    .channel(`match-${queueId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'match_queue',
        filter: `id=eq.${queueId}`,
      },
      async (payload) => {
        if (payload.new.status === 'matched' && payload.new.room_id) {
          // Fetch partner's info
          if (payload.new.matched_with) {
            const { data: partner } = await supabase
              .from('match_queue')
              .select('display_name')
              .eq('id', payload.new.matched_with)
              .single();

            onMatch({
              ...payload.new,
              partnerName: partner?.display_name || 'Anonymous',
            });
          } else {
            onMatch(payload.new);
          }
        }
      }
    )
    .subscribe();

  return subscription;
};

/**
 * Leave the queue or call
 * @param {string} queueId - The queue entry ID
 */
export const leaveQueue = async (queueId) => {
  try {
    const { error } = await supabase
      .from('match_queue')
      .delete()
      .eq('id', queueId);

    if (error) throw error;
  } catch (error) {
    console.error('Error leaving queue:', error);
    throw error;
  }
};

/**
 * Get current number of online users
 * @returns {Promise<number>} Number of users in queue or in calls
 */
export const getOnlineCount = async () => {
  try {
    const { count, error } = await supabase
      .from('match_queue')
      .select('*', { count: 'exact', head: true })
      .in('status', ['waiting', 'matched', 'in_call']);

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error getting online count:', error);
    return 0;
  }
};

/**
 * Update status to in_call
 * @param {string} queueId - The queue entry ID
 */
export const updateToInCall = async (queueId) => {
  try {
    const { error } = await supabase
      .from('match_queue')
      .update({ status: 'in_call' })
      .eq('id', queueId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating to in_call:', error);
  }
};
