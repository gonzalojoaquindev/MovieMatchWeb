import { useState, useEffect } from 'react';
import { X, Plus, Check, List } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface MovieList {
  id: string;
  name: string;
  description: string;
  hasMovie?: boolean;
}

interface AddToListModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieId: string;
  movieTitle: string;
  movieTmdbId: number;
}

export default function AddToListModal({ isOpen, onClose, movieId, movieTitle, movieTmdbId }: AddToListModalProps) {
  const [lists, setLists] = useState<MovieList[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadLists();
      setSuccessMessage(null);
      setShowCreateForm(false);
    }
  }, [isOpen, movieTmdbId]);

  const loadLists = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userLists, error: listsError } = await supabase
        .from('movie_lists')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (listsError) throw listsError;

      const { data: listItems, error: itemsError } = await supabase
        .from('movie_list_items')
        .select('list_id')
        .eq('movie_tmdb_id', movieTmdbId);

      if (itemsError) throw itemsError;

      const itemListIds = new Set(listItems?.map(item => item.list_id) || []);

      const listsWithStatus = (userLists || []).map(list => ({
        ...list,
        hasMovie: itemListIds.has(list.id)
      }));

      setLists(listsWithStatus);
    } catch (error) {
      console.error('Error loading lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const createList = async () => {
    if (!newListName.trim()) return;

    try {
      setCreating(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: newList, error: createError } = await supabase
        .from('movie_lists')
        .insert({
          user_id: user.id,
          name: newListName.trim(),
          description: newListDescription.trim()
        })
        .select()
        .single();

      if (createError) throw createError;

      const { error: addError } = await supabase
        .from('movie_list_items')
        .insert({
          list_id: newList.id,
          movie_tmdb_id: movieTmdbId
        });

      if (addError) throw addError;

      setNewListName('');
      setNewListDescription('');
      setShowCreateForm(false);
      setSuccessMessage(`Created "${newList.name}" and added movie`);
      await loadLists();

      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Error creating list:', error);
    } finally {
      setCreating(false);
    }
  };

  const toggleMovieInList = async (listId: string, hasMovie: boolean, listName: string) => {
    try {
      if (hasMovie) {
        const { error } = await supabase
          .from('movie_list_items')
          .delete()
          .eq('list_id', listId)
          .eq('movie_tmdb_id', movieTmdbId);

        if (error) throw error;
        setSuccessMessage(`Removed from "${listName}"`);
      } else {
        const { error } = await supabase
          .from('movie_list_items')
          .insert({
            list_id: listId,
            movie_tmdb_id: movieTmdbId
          });

        if (error) throw error;
        setSuccessMessage(`Added to "${listName}"`);
      }

      await loadLists();

      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Error toggling movie in list:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Save to list</h2>
            <p className="text-xs text-gray-500 mt-0.5">{movieTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {successMessage && (
          <div className="bg-green-50 border-b border-green-200 px-4 py-2">
            <div className="flex items-center gap-2 text-green-700 text-sm">
              <Check size={16} />
              <span>{successMessage}</span>
            </div>
          </div>
        )}

        <div className="overflow-y-auto max-h-[calc(80vh-80px)]">
          {loading ? (
            <div className="p-8 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
            </div>
          ) : (
            <>
              <div className="p-4">
                {lists.length > 0 ? (
                  <div className="space-y-2">
                    {lists.map((list) => (
                      <button
                        key={list.id}
                        onClick={() => toggleMovieInList(list.id, list.hasMovie || false, list.name)}
                        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left"
                      >
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                          list.hasMovie
                            ? 'bg-pink-500 border-pink-500'
                            : 'border-gray-300'
                        }`}>
                          {list.hasMovie && <Check size={14} className="text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 text-sm">{list.name}</div>
                          {list.description && (
                            <div className="text-xs text-gray-500 truncate">{list.description}</div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <List size={40} className="text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No lists yet</p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 p-4">
                {showCreateForm ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="List name"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                      autoFocus
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={newListDescription}
                      onChange={(e) => setNewListDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setShowCreateForm(false);
                          setNewListName('');
                          setNewListDescription('');
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={createList}
                        disabled={!newListName.trim() || creating}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        {creating ? 'Creating...' : 'Create'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 text-gray-700 rounded-lg hover:border-pink-500 hover:text-pink-500 transition-colors text-sm font-medium"
                  >
                    <Plus size={18} />
                    <span>Create new list</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
