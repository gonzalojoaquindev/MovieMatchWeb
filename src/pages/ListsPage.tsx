import { useState, useEffect } from 'react';
import { List, Plus, Trash2, Film, ArrowLeft, Trophy } from 'lucide-react';
import { supabase } from '../lib/supabase';
import GlobalListPage from './GlobalListPage';
import UserListDetailPage from './UserListDetailPage';

interface GlobalList {
  id: string;
  name: string;
  description: string;
  source_url: string;
}

interface MovieList {
  id: string;
  name: string;
  description: string;
  created_at: string;
  movieCount?: number;
}

interface ListsPageProps {
  onBack?: () => void;
}

export default function ListsPage({ onBack }: ListsPageProps) {
  const [lists, setLists] = useState<MovieList[]>([]);
  const [globalLists, setGlobalLists] = useState<GlobalList[]>([]);
  const [selectedList, setSelectedList] = useState<MovieList | null>(null);
  const [selectedGlobalListId, setSelectedGlobalListId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');

  useEffect(() => {
    loadLists();
    loadGlobalLists();
  }, []);

  const loadGlobalLists = async () => {
    const { data } = await supabase.from('global_lists').select('*').order('name');
    setGlobalLists(data || []);
  };

  const loadLists = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userLists, error } = await supabase
        .from('movie_lists')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const listsWithCounts = await Promise.all(
        (userLists || []).map(async (list) => {
          const { count } = await supabase
            .from('movie_list_items')
            .select('*', { count: 'exact', head: true })
            .eq('list_id', list.id);
          return { ...list, movieCount: count || 0 };
        })
      );

      setLists(listsWithCounts);
    } catch (error) {
      console.error('Error loading lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const createList = async () => {
    if (!newListName.trim()) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('movie_lists')
        .insert({ user_id: user.id, name: newListName.trim(), description: newListDescription.trim() });

      if (error) throw error;

      setNewListName('');
      setNewListDescription('');
      setShowCreateForm(false);
      await loadLists();
    } catch (error) {
      console.error('Error creating list:', error);
    }
  };

  const deleteList = async (listId: string) => {
    if (!confirm('¿Seguro que quieres eliminar esta lista?')) return;
    try {
      const { error } = await supabase.from('movie_lists').delete().eq('id', listId);
      if (error) throw error;
      if (selectedList?.id === listId) setSelectedList(null);
      await loadLists();
    } catch (error) {
      console.error('Error deleting list:', error);
    }
  };

  if (selectedGlobalListId) {
    return (
      <GlobalListPage
        listId={selectedGlobalListId}
        onBack={() => setSelectedGlobalListId(null)}
      />
    );
  }

  if (selectedList) {
    return (
      <UserListDetailPage
        list={selectedList}
        onBack={() => setSelectedList(null)}
        onListChanged={loadLists}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 pb-20">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          {onBack && (
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Mis Listas</h1>
            <p className="text-sm text-gray-500 mt-0.5">Organiza tus películas favoritas</p>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold flex items-center gap-2 hover:from-rose-600 hover:to-pink-600 transition-colors text-sm shadow-sm"
          >
            <Plus size={18} />
            Nueva Lista
          </button>
        </div>

        {showCreateForm && (
          <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-3">Crear nueva lista</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Nombre de la lista"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm"
              />
              <input
                type="text"
                placeholder="Descripción (opcional)"
                value={newListDescription}
                onChange={(e) => setNewListDescription(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:border-transparent text-sm"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { setShowCreateForm(false); setNewListName(''); setNewListDescription(''); }}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  onClick={createList}
                  disabled={!newListName.trim()}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl hover:from-rose-600 hover:to-pink-600 transition-colors disabled:opacity-40 text-sm font-semibold"
                >
                  Crear
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-400 mb-4" />
            <p className="text-gray-500 text-sm">Cargando listas...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {globalLists.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                  <Trophy size={12} />
                  Listas Curadas
                </p>
                {globalLists.map((gl) => (
                  <div
                    key={gl.id}
                    onClick={() => setSelectedGlobalListId(gl.id)}
                    className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition-all mb-2 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <Trophy size={18} className="text-amber-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-sm">{gl.name}</h3>
                      {gl.description && (
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{gl.description}</p>
                      )}
                    </div>
                    <span className="text-xs text-amber-600 font-medium flex-shrink-0">Ver</span>
                  </div>
                ))}
              </div>
            )}

            {lists.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
                  <List size={12} />
                  Mis Listas
                </p>
                {lists.map((list) => (
                  <div
                    key={list.id}
                    onClick={() => setSelectedList(list)}
                    className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition-all mb-2 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0">
                      <Film size={18} className="text-rose-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-sm">{list.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {list.movieCount} {list.movieCount === 1 ? 'película' : 'películas'}
                        {list.description && ` · ${list.description}`}
                      </p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteList(list.id); }}
                      className="p-2 hover:bg-red-50 rounded-xl transition-colors flex-shrink-0"
                    >
                      <Trash2 size={15} className="text-gray-300 hover:text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {lists.length === 0 && globalLists.length === 0 && (
              <div className="text-center py-20">
                <List size={48} className="text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-700 mb-2">Sin listas todavía</h3>
                <p className="text-gray-500 text-sm mb-6">Crea tu primera lista para organizar tus películas</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold hover:from-rose-600 hover:to-pink-600 transition-colors"
                >
                  Crear primera lista
                </button>
              </div>
            )}

            {lists.length === 0 && globalLists.length > 0 && (
              <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <List size={36} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No tienes listas personales</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl font-semibold text-sm hover:from-rose-600 hover:to-pink-600 transition-colors"
                >
                  Crear lista
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
