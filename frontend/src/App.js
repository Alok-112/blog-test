import React, { useState, useEffect, useCallback } from 'react';
import { Heart, MessageCircle, Trash2, ArrowLeft, Send, Edit3, LogOut } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    const savedToken = sessionStorage.getItem('token');
    const savedUser = sessionStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/posts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      console.error('Error fetching posts:', err);
    }
  }, [token]);

  useEffect(() => {
    if (token && currentPage === 'posts') {
      fetchPosts();
    }
  }, [token, currentPage, fetchPosts]);

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setCurrentPage('login');
  };

  if (!token) {
    return <AuthPage setToken={setToken} setUser={setUser} setCurrentPage={setCurrentPage} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                BlogHub
              </h1>
              <div className="hidden md:flex gap-2">
                <button 
                  onClick={() => setCurrentPage('posts')} 
                  className={`px-4 py-2 rounded-lg transition-all ${currentPage === 'posts' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  All Posts
                </button>
                <button 
                  onClick={() => setCurrentPage('create')} 
                  className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${currentPage === 'create' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Edit3 size={16} />
                  Create Post
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700 hidden md:inline">
                Welcome, {user?.username}
              </span>
              <button 
                onClick={logout} 
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
              >
                <LogOut size={18} />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {currentPage === 'posts' && (
          <PostList posts={posts} setSelectedPost={setSelectedPost} setCurrentPage={setCurrentPage} />
        )}
        {currentPage === 'create' && (
          <CreatePost token={token} setCurrentPage={setCurrentPage} fetchPosts={fetchPosts} />
        )}
        {currentPage === 'detail' && selectedPost && (
          <PostDetail post={selectedPost} token={token} user={user} setCurrentPage={setCurrentPage} fetchPosts={fetchPosts} />
        )}
      </div>
    </div>
  );
}

function AuthPage({ setToken, setUser, setCurrentPage }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    
    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    const body = isLogin 
      ? { email: formData.email, password: formData.password }
      : formData;

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setCurrentPage('posts');
      } else {
        setError(data.message || 'Authentication failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            BlogHub
          </h1>
          <p className="text-gray-600">{isLogin ? 'Welcome back!' : 'Create your account'}</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                placeholder="Choose a username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <button 
            onClick={handleSubmit} 
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-blue-600 font-medium hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}

function PostList({ posts, setSelectedPost, setCurrentPage }) {
  const handlePostClick = (post) => {
    setSelectedPost(post);
    setCurrentPage('detail');
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Latest Posts</h2>
        <p className="text-gray-600">Discover stories from our community</p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <div className="text-gray-400 mb-4">
            <Edit3 size={64} className="mx-auto" />
          </div>
          <p className="text-gray-600 text-lg">No posts yet. Be the first to create one!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map(post => (
            <div 
              key={post.id} 
              onClick={() => handlePostClick(post)}
              className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors">
                  {post.title}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {post.content.substring(0, 150)}...
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{post.author_name}</p>
                    <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleDateString()}</p>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Heart size={16} className="text-red-500" />
                      <span>{post.like_count || 0}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle size={16} className="text-blue-500" />
                      <span>{post.comment_count || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CreatePost({ token, setCurrentPage, fetchPosts }) {
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (status) => {
    setError('');

    try {
      const res = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, status })
      });

      const data = await res.json();

      if (res.ok) {
        fetchPosts();
        setCurrentPage('posts');
      } else {
        setError(data.message || 'Failed to create post');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Create New Post</h2>
        
        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              type="text"
              placeholder="Give your post an engaging title..."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-lg"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <textarea
              placeholder="Share your thoughts..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={12}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              onClick={() => handleSubmit('DRAFT')} 
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-all"
            >
              Save as Draft
            </button>
            <button 
              onClick={() => handleSubmit('PUBLISHED')} 
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all"
            >
              Publish Now
            </button>
            <button 
              onClick={() => setCurrentPage('posts')} 
              className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostDetail({ post, token, user, setCurrentPage, fetchPosts }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/posts/${post.id}/comments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setComments(data.comments || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  }, [post.id, token]);

  const checkLikeStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/posts/${post.id}/likes/count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setLikeCount(data.likeCount || 0);
      setLiked(data.userLiked || false);
    } catch (err) {
      console.error('Error checking like status:', err);
    }
  }, [post.id, token]);

  useEffect(() => {
    fetchComments();
    checkLikeStatus();
  }, [fetchComments, checkLikeStatus]);

  const handleLike = async () => {
    try {
      const endpoint = liked ? 'unlike' : 'like';
      const res = await fetch(`${API_URL}/posts/${post.id}/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setLiked(!liked);
        setLikeCount(prev => liked ? prev - 1 : prev + 1);
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleCommentSubmit = async () => {
    if (!newComment.trim()) return;

    try {
      const res = await fetch(`${API_URL}/posts/${post.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ content: newComment })
      });

      if (res.ok) {
        setNewComment('');
        fetchComments();
      }
    } catch (err) {
      console.error('Error posting comment:', err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;

    try {
      const res = await fetch(`${API_URL}/posts/${post.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        fetchPosts();
        setCurrentPage('posts');
      }
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button 
        onClick={() => setCurrentPage('posts')} 
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Back to Posts
      </button>
      
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">{post.title}</h1>
          
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-200">
            <div>
              <p className="font-medium text-gray-800">{post.author_name}</p>
              <p className="text-sm text-gray-500">{new Date(post.created_at).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
          </div>

          <div className="prose prose-lg max-w-none mb-8">
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{post.content}</p>
          </div>
          
          <div className="flex items-center gap-3 pt-6 border-t border-gray-200">
            <button 
              onClick={handleLike} 
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                liked 
                  ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Heart size={20} className={liked ? 'fill-current' : ''} />
              <span className="font-medium">{likeCount}</span>
            </button>
            
            {user.id === post.author_id && (
              <button 
                onClick={handleDelete} 
                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all ml-auto"
              >
                <Trash2 size={18} />
                Delete Post
              </button>
            )}
          </div>
        </div>

        <div className="bg-gray-50 p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Comments ({comments.length})
          </h3>
          
          <div className="mb-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            />
            <button 
              onClick={handleCommentSubmit}
              disabled={!newComment.trim()}
              className="mt-3 flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
              Post Comment
            </button>
          </div>

          <div className="space-y-4">
            {comments.map(comment => (
              <div key={comment.id} className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-800">{comment.author_name}</p>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;