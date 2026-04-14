import { useState, useRef } from 'react';
import { ArrowLeft, Camera, Check, AlertCircle, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import UserAvatar from '../components/UserAvatar';

interface EditProfilePageProps {
  onBack: () => void;
}

const AVATAR_COLORS = [
  { id: 'rose', label: 'Rosa', class: 'bg-gradient-to-br from-rose-400 to-rose-600' },
  { id: 'pink', label: 'Pink', class: 'bg-gradient-to-br from-pink-400 to-pink-600' },
  { id: 'blue', label: 'Azul', class: 'bg-gradient-to-br from-blue-400 to-blue-600' },
  { id: 'green', label: 'Verde', class: 'bg-gradient-to-br from-green-400 to-green-600' },
  { id: 'amber', label: 'Ámbar', class: 'bg-gradient-to-br from-amber-400 to-amber-600' },
];

export default function EditProfilePage({ onBack }: EditProfilePageProps) {
  const { user, profile, updateProfile } = useAuth();

  const [name, setName] = useState(profile?.name || '');
  const [selectedColor, setSelectedColor] = useState('rose');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleSaveProfile = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setSaveError('');
    setSaveSuccess(false);
    try {
      await updateProfile(name.trim());
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setPwError('');
    setPwSuccess(false);
    if (!newPassword || !confirmPassword) {
      setPwError('Completa todos los campos');
      return;
    }
    if (newPassword.length < 6) {
      setPwError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('Las contraseñas no coinciden');
      return;
    }
    setPwSaving(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password: currentPassword,
      });
      if (signInError) {
        setPwError('La contraseña actual no es correcta');
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess(true);
      setTimeout(() => setPwSuccess(false), 3000);
    } catch (err: unknown) {
      setPwError(err instanceof Error ? err.message : 'Error al cambiar contraseña');
    } finally {
      setPwSaving(false);
    }
  };

  const initials = name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-white pb-24">
      <div className="max-w-xl mx-auto px-4">
        <div className="flex items-center gap-3 pt-6 pb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white rounded-full transition-colors shadow-sm bg-white/80"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Editar perfil</h1>
            <p className="text-xs text-gray-500 mt-0.5">Actualiza tu información personal</p>
          </div>
        </div>

        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
              <div
                className={`w-full h-full flex items-center justify-center text-white text-3xl font-bold ${
                  AVATAR_COLORS.find((c) => c.id === selectedColor)?.class || AVATAR_COLORS[0].class
                }`}
              >
                {initials}
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center shadow-md border-2 border-white">
              <Camera size={14} className="text-white" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Elige el color de tu avatar</p>
          <div className="flex gap-2.5 mt-2">
            {AVATAR_COLORS.map((color) => (
              <button
                key={color.id}
                onClick={() => setSelectedColor(color.id)}
                className={`w-8 h-8 rounded-full ${color.class} transition-all ${
                  selectedColor === color.id
                    ? 'ring-2 ring-offset-2 ring-rose-400 scale-110'
                    : 'hover:scale-105'
                }`}
                title={color.label}
              />
            ))}
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wide">
              Información personal
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Nombre
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-3 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
                />
                <p className="text-xs text-gray-400 mt-1.5 ml-1">El email no se puede cambiar</p>
              </div>
            </div>

            {saveError && (
              <div className="flex items-center gap-2 mt-4 p-3 bg-red-50 border border-red-100 rounded-xl">
                <AlertCircle size={15} className="text-red-500 flex-shrink-0" />
                <p className="text-xs text-red-600">{saveError}</p>
              </div>
            )}

            {saveSuccess && (
              <div className="flex items-center gap-2 mt-4 p-3 bg-green-50 border border-green-100 rounded-xl">
                <Check size={15} className="text-green-500 flex-shrink-0" />
                <p className="text-xs text-green-600">Perfil actualizado correctamente</p>
              </div>
            )}

            <button
              onClick={handleSaveProfile}
              disabled={saving || !name.trim() || name.trim() === profile?.name}
              className="w-full mt-5 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold text-sm hover:from-rose-600 hover:to-pink-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : saveSuccess ? (
                <>
                  <Check size={16} />
                  Guardado
                </>
              ) : (
                'Guardar cambios'
              )}
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Lock size={15} className="text-gray-500" />
              <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                Cambiar contraseña
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Contraseña actual
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Nueva contraseña
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Confirmar contraseña
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1.5 ml-1">Las contraseñas no coinciden</p>
                )}
              </div>
            </div>

            {pwError && (
              <div className="flex items-center gap-2 mt-4 p-3 bg-red-50 border border-red-100 rounded-xl">
                <AlertCircle size={15} className="text-red-500 flex-shrink-0" />
                <p className="text-xs text-red-600">{pwError}</p>
              </div>
            )}

            {pwSuccess && (
              <div className="flex items-center gap-2 mt-4 p-3 bg-green-50 border border-green-100 rounded-xl">
                <Check size={15} className="text-green-500 flex-shrink-0" />
                <p className="text-xs text-green-600">Contraseña actualizada correctamente</p>
              </div>
            )}

            <button
              onClick={handleChangePassword}
              disabled={pwSaving || !currentPassword || !newPassword || !confirmPassword}
              className="w-full mt-5 py-3 bg-gray-800 text-white rounded-xl font-semibold text-sm hover:bg-gray-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              {pwSaving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : pwSuccess ? (
                <>
                  <Check size={16} />
                  Actualizada
                </>
              ) : (
                'Cambiar contraseña'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
