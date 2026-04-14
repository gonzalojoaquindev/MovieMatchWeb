import { User, Settings, Heart, LogOut, Pencil } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import UserAvatar from '../components/UserAvatar';

interface ProfilePageProps {
  onNavigateToSettings?: () => void;
  onNavigateToEditProfile?: () => void;
}

export default function ProfilePage({ onNavigateToSettings, onNavigateToEditProfile }: ProfilePageProps) {
  const { user, profile, partnerProfile, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-white pb-20">
      <div className="max-w-xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-gradient-to-br from-rose-400 to-pink-500 rounded-xl">
            <User size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Mi perfil</h1>
            <p className="text-xs text-gray-500">Gestiona tu cuenta</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center gap-4 mb-5">
              <UserAvatar name={profile?.name || 'User'} size="lg" />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-gray-900 truncate">{profile?.name || 'User'}</h2>
                <p className="text-sm text-gray-500 truncate">{user?.email}</p>
              </div>
              <button
                onClick={onNavigateToEditProfile}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-500 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
              >
                <Pencil size={13} />
                Editar
              </button>
            </div>

            {partnerProfile && (
              <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-3.5 mb-4 border border-pink-200">
                <div className="flex items-center gap-3">
                  <UserAvatar name={partnerProfile.name} size="md" />
                  <div>
                    <p className="text-xs text-gray-500">Conectado con</p>
                    <p className="font-bold text-gray-800 text-sm">{partnerProfile.name}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <button
                onClick={onNavigateToSettings}
                className="w-full flex items-center gap-3 p-3.5 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors text-left"
              >
                <Heart size={18} className="text-rose-500" />
                <span className="text-gray-800 font-medium text-sm">Ajustes de pareja</span>
              </button>

              <button
                onClick={onNavigateToEditProfile}
                className="w-full flex items-center gap-3 p-3.5 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors text-left"
              >
                <Settings size={18} className="text-gray-600" />
                <span className="text-gray-800 font-medium text-sm">Editar perfil</span>
              </button>

              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 p-3.5 bg-gray-50 hover:bg-red-50 rounded-xl transition-colors text-left group"
              >
                <LogOut size={18} className="text-gray-400 group-hover:text-red-400 transition-colors" />
                <span className="text-gray-600 group-hover:text-red-500 font-medium text-sm transition-colors">Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
