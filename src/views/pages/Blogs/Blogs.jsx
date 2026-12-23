import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Clock, User, ArrowRight, BookOpen, Tag } from 'lucide-react';
import { supabase } from '../../../controllers/services/supabase';
import SplitText from '../../components/Motion/SplitText';
import ScrollReveal from '../../components/Motion/ScrollReveal';

const categories = ['All', 'Market Insights', 'Selling Guide', 'Home Buying', 'Legal & Finance'];

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBlogs(data || []);
    } catch (err) {
      console.error('Error fetching blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBlogs = blogs.filter((blog) => {
    const matchesCategory = selectedCategory === 'All' || blog.category === selectedCategory;
    const matchesSearch =
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="blogs-page" style={{ background: 'var(--background)', minHeight: '100vh', paddingBottom: '5rem' }}>
      {/* Hero Banner Header */}
      <div style={{
        position: 'relative',
        backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.85)), url(https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        padding: '5rem 1rem 4rem 1rem',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <SplitText text="BLOGS & INSIGHTS" style={{ fontSize: '3.2rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#ffffff', marginBottom: '0.5rem' }} />
          
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem', color: 'rgba(255, 255, 255, 0.85)', fontWeight: '600', marginBottom: '1.2rem' }}>
            <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <span style={{ color: 'var(--accent)' }}>Blogs</span>
          </div>

          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.9)', maxWidth: '650px', margin: '0 auto', lineHeight: '1.6' }}>
            Expert market advice, buying guides, and property investment insights in UP.
          </motion.p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="container" style={{ maxWidth: '1100px', margin: '3rem auto 0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
          {/* Category Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '50px',
                  border: selectedCategory === cat ? 'none' : '1px solid var(--border)',
                  backgroundColor: selectedCategory === cat ? 'var(--accent)' : 'var(--bg-secondary)',
                  color: selectedCategory === cat ? '#ffffff' : 'var(--text-main)',
                  fontWeight: selectedCategory === cat ? '700' : '500',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: selectedCategory === cat ? '0 4px 14px rgba(220, 38, 38, 0.3)' : 'none'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search blogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 1rem 0.65rem 2.6rem',
                borderRadius: '50px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--card-bg, #ffffff)',
                color: 'var(--text-main)',
                fontSize: '0.9rem'
              }}
            />
          </div>
        </div>

        {/* Blog Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass" style={{ height: '360px', borderRadius: 'var(--radius-xl)', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="glass" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
            <BookOpen size={54} color="var(--accent)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--text-main)' }}>No Articles Found</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0.5rem auto' }}>
              No blogs match your selected filter. Try selecting "All" or changing your search terms.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
            {filteredBlogs.map((blog) => (
              <ScrollReveal key={blog.id} direction="up">
                <motion.div
                  className="glass"
                  whileHover={{ y: -5, boxShadow: '0 15px 35px rgba(0,0,0,0.1)' }}
                  style={{
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--border)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '100%',
                    backgroundColor: 'var(--card-bg, #ffffff)'
                  }}
                >
                  <div>
                    {/* Image Header */}
                    <div style={{ position: 'relative', height: '200px', backgroundColor: '#0f172a', overflow: 'hidden' }}>
                      <img
                        src={blog.cover_image_url || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
                        alt={blog.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                      />
                      <span style={{
                        position: 'absolute',
                        top: '1rem',
                        left: '1rem',
                        backgroundColor: 'var(--accent)',
                        color: '#ffffff',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '50px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}>
                        {blog.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div style={{ padding: '1.5rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><User size={13} /> {blog.author}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={13} /> {blog.read_time}</span>
                      </div>

                      <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)', margin: '0 0 0.6rem 0', lineHeight: '1.4' }}>
                        {blog.title}
                      </h3>

                      {blog.excerpt && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {blog.excerpt}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Read Article Footer */}
                  <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)' }}>
                    <Link
                      to={`/blogs/${blog.slug || blog.id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        color: 'var(--accent)',
                        fontWeight: '700',
                        fontSize: '0.95rem',
                        textDecoration: 'none'
                      }}
                    >
                      <span>Read Article</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blogs;
