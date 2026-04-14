import { useState, useEffect } from 'react';
import { X, Heart, Check, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import UserAvatar from './UserAvatar';

interface CoupleRequest {
  id: string;
  from_user_id: string;
  to_user_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  from_profile?: {
    name: string;
    avatar_url?: string;
  };
}

interface NotificationsModalProps {
  onClose: () => void;
  onRequestsChange?: () => void;
}

export default function NotificationsModal({ onClose, onRequestsChange }: NotificationsModalProps) {
  const { user, refreshCouple } = useAuth();
  const [requests, setRequests] = useState<CoupleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('couple_requests')
        .select(`
          id,
          from_user_id,
          to_user_id,
          status,
          created_at
        `)
        .eq('to_user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const requestsWithProfiles = await Promise.all(
        (data || []).map(async (request) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('name, avatar_url')
            .eq('id', request.from_user_id)
            .maybeSingle();

          return {
            ...request,
            from_profile: profile || { name: 'Unknown User' },
          };
        })
      );

      setRequests(requestsWithProfiles);
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId: string, fromUserId: string) => {
    if (!user) return;
    setProcessingId(requestId);

    try {
      await supabase
        .from('couple_requests')
        .update({ status: 'accepted', updated_at: new Date().toISOString() })
        .eq('id', requestId);

      const user1Id = user.id < fromUserId ? user.id : fromUserId;
      const user2Id = user.id < fromUserId ? fromUserId : user.id;

      await supabase.from('couples').insert({
        user1_id: user1Id,
        user2_id: user2Id,
      });

      await refreshCouple();
      await loadRequests();
      onRequestsChange?.();
    } catch (error) {
      console.error('Error accepting request:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (requestId: string) => {
    setProcessingId(requestId);

    try {
      await supabase
        .from('couple_requests')
        .update({ status: 'rejected', updated_at: new Date().toISOString() })
        .eq('id', requestId);

      await loadRequests();
      onRequestsChange?.();
    } catch (error) {
      console.error('Error rejecting request:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden">
        <div className="sticky top-0 bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Heart size={24} fill="white" />
            Notifications
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-12 px-6">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart size={40} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No new notifications</h3>
              <p className="text-gray-600">Connection requests will appear here</p>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {pendingRequests.map((request) => (
                <div
                  key={request.id}
                  className="bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200 rounded-2xl p-4"
                >
                  <div className="flex items-start gap-4">
                    <UserAvatar
                      name={request.from_profile?.name}
                      imageUrl={request.from_profile?.avatar_url}
                      size="lg"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-800">
                          {request.from_profile?.name}
                        </h3>
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock size={12} />
                          {new Date(request.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-4">
                        wants to connect as your partner
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAccept(request.id, request.from_user_id)}
                          disabled={processingId === request.id}
                          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
                        >
                          <Check size={16} />
                          {processingId === request.id ? 'Accepting...' : 'Accept'}
                        </button>
                        <button
                          onClick={() => handleReject(request.id)}
                          disabled={processingId === request.id}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all disabled:opacity-50"
                        >
                          <XCircle size={16} />
                          {processingId === request.id ? 'Rejecting...' : 'Decline'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
