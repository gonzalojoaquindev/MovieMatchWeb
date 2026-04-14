import { useState, useEffect } from 'react';
import { Film, Heart, Eye, List, User, Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import NotificationsModal from './NotificationsModal';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasNotifications, setHasNotifications] = useState(false);

  useEffect(() => {
    if (!user) return;

    const checkNotifications = async () => {
      const { data } = await supabase
        .from('couple_requests')
        .select('id')
        .eq('to_user_id', user.id)
        .eq('status', 'pending')
        .limit(1);

      setHasNotifications((data?.length || 0) > 0);
    };

    checkNotifications();

    const subscription = supabase
      .channel('couple_requests_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'couple_requests',
          filter: `to_user_id=eq.${user.id}`,
        },
        () => {
          checkNotifications();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  const tabs = [
    { id: 'discover', label: 'Descubrir', icon: Film },
    { id: 'liked', label: 'Me gusta', icon: Heart },
    { id: 'watched', label: 'Vistas', icon: Eye },
    { id: 'lists', label: 'Listas', icon: List },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 shadow-lg">
        <div className="max-w-screen-xl mx-auto px-2">
          <div className="flex justify-around items-center h-16">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex flex-col items-center justify-center flex-1 h-full transition-all gap-0.5 ${
                    isActive ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-rose-50' : ''}`}>
                    <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span className={`text-[10px] font-medium leading-none ${isActive ? 'text-rose-500' : 'text-gray-400'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}

            <button
              onClick={() => setShowNotifications(true)}
              className="flex flex-col items-center justify-center flex-1 h-full transition-all gap-0.5 text-gray-400 hover:text-gray-600 relative"
            >
              <div className="p-1 rounded-xl">
                <Bell size={22} strokeWidth={1.8} />
              </div>
              {hasNotifications && (
                <span className="absolute top-2.5 right-[18%] w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              )}
              <span className="text-[10px] font-medium leading-none text-gray-400">Alertas</span>
            </button>
          </div>
        </div>
      </nav>

      {showNotifications && (
        <NotificationsModal
          onClose={() => setShowNotifications(false)}
          onRequestsChange={() => {
            if (user) {
              supabase
                .from('couple_requests')
                .select('id')
                .eq('to_user_id', user.id)
                .eq('status', 'pending')
                .limit(1)
                .then(({ data }) => {
                  setHasNotifications((data?.length || 0) > 0);
                });
            }
          }}
        />
      )}
    </>
  );
}
