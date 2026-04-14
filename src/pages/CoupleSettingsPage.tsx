import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Heart, UserPlus, Link2, Copy, Check, LogOut, User, Camera, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import UserAvatar from '../components/UserAvatar';

interface CoupleSettingsPageProps {
  onBack: () => void;
}

export default function CoupleSettingsPage({ onBack }: CoupleSettingsPageProps) {
  const { user, profile, couple, partnerProfile, signOut, updateProfile, refreshCouple } = useAuth();
  const [partnerEmail, setPartnerEmail] = useState('');
  const [name, setName] = useState(profile?.name || '');
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile?.name) {
      setName(profile.name);
    }
    if (profile?.avatar_url) {
      setAvatarUrl(profile.avatar_url);
    }
  }, [profile]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadingImage(true);
    setError('');

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      setAvatarUrl(publicUrl);
      await updateProfile(name, publicUrl);
      setSuccess('Profile picture updated!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await updateProfile(name, avatarUrl);
      setSuccess('Profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data: partnerId, error: rpcError } = await supabase
        .rpc('get_user_by_email', { search_email: partnerEmail.toLowerCase().trim() })
        .single();

      if (rpcError || !partnerId) {
        setError('Partner not found. Make sure they have an account with this email.');
        setLoading(false);
        return;
      }

      if (partnerId === user!.id) {
        setError('You cannot send a request to yourself.');
        setLoading(false);
        return;
      }

      const { error: requestError } = await supabase
        .from('couple_requests')
        .insert({
          from_user_id: user!.id,
          to_user_id: partnerId,
          status: 'pending',
        });

      if (requestError) {
        if (requestError.code === '23505') {
          setError('You already sent a request to this partner.');
        } else {
          throw requestError;
        }
      } else {
        setSuccess('Connection request sent! Your partner will receive a notification.');
        setPartnerEmail('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send connection request');
    } finally {
      setLoading(false);
    }
  };

  const copyEmail = () => {
    if (user?.email) {
      navigator.clipboard.writeText(user.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
              <Heart className="text-white" size={24} fill="white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Couple Settings</h1>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-pink-500" />
                Your Profile
              </h2>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Profile Picture</label>
                <div className="flex items-center gap-6">
                  <div className="relative">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={name}
                        className="w-24 h-24 rounded-full object-cover border-4 border-pink-200"
                      />
                    ) : (
                      <UserAvatar name={name || 'User'} size="xl" />
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="absolute bottom-0 right-0 w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all disabled:opacity-50"
                    >
                      {uploadingImage ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Camera size={18} />
                      )}
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Upload size={18} />
                      {uploadingImage ? 'Uploading...' : 'Upload Photo'}
                    </button>
                    <p className="text-xs text-gray-500 mt-2">JPG, PNG or GIF. Max 5MB.</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none transition-colors"
                    placeholder="Your name"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>

            <hr className="border-gray-200" />

            {couple ? (
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Link2 size={20} className="text-pink-500" />
                  Connected Partner
                </h2>
                <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-6 border-2 border-pink-200">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {partnerProfile?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{partnerProfile?.name || 'Partner'}</h3>
                      <p className="text-sm text-gray-600">Connected since {new Date(couple.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <UserPlus size={20} className="text-pink-500" />
                  Connect with Partner
                </h2>

                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-6">
                  <h3 className="font-semibold text-blue-900 mb-2">Share Your Email</h3>
                  <p className="text-sm text-blue-700 mb-3">
                    Share this email with your partner so they can connect with you:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-white px-4 py-2 rounded-lg text-sm font-mono border-2 border-blue-300">
                      {user?.email}
                    </code>
                    <button
                      onClick={copyEmail}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2"
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                <form onSubmit={handleConnectPartner} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Partner's Email
                    </label>
                    <input
                      type="email"
                      value={partnerEmail}
                      onChange={(e) => setPartnerEmail(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none transition-colors"
                      placeholder="partner@email.com"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Enter your partner's email address to connect your accounts
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold rounded-xl shadow-md transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    <UserPlus size={18} />
                    {loading ? 'Connecting...' : 'Connect Partner'}
                  </button>
                </form>
              </div>
            )}

            {(error || success) && (
              <div className={`px-4 py-3 rounded-xl border-2 ${
                error
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-green-50 border-green-200 text-green-700'
              }`}>
                {error || success}
              </div>
            )}

            <hr className="border-gray-200" />

            <div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
