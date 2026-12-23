import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, User, Calendar, Share2, BookOpen } from 'lucide-react';
import { supabase } from '../../../controllers/services/supabase';

const BlogDetail = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogDetail = async () => {
      setLoading(true);
      try {
        // Check whether slug is UUID or string slug
        let query = supabase.from('blogs').select('*').eq('is_published', true);
        if (slug.includes('-')) {
          query = query.eq('slug', slug);
        } else {
          query = query.or(`slug.eq.${slug},id.eq.${slug}`);
        }

        const { data, error } = await query.single();
        if (error && error.code !== 'PGRST116') throw error;

        if (!data) {
          // Fallback search by id
          const { data: fallbackData } = await supabase.from('blogs').select('*').eq('id', slug).single();
          setBlog(fallbackData);
        } else {
          setBlog(data);
        }
      } catch (err) {
        console.error('Error fetching blog detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogDetail();
  }, [slug]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: blog?.title,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Article link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="container section-padding" style={{ maxWidth: '800px', margin: '4rem auto', minHeight: '60vh' }}>
        <div className="glass" style={{ height: '400px', borderRadius: 'var(--radius-xl)', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="container section-padding" style={{ maxWidth: '800px', margin: '5rem auto', textAlign: 'center', minHeight: '60vh' }}>
        <BookOpen size={64} color="var(--accent)" style={{ opacity: 0.4, marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-main)' }}>Article Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 2rem 0' }}>The blog article you are looking for does not exist or has been removed.</p>
        <Link to="/blogs" className="btn-primary" style={{ padding: '0.75rem 2rem', textDecoration: 'none', borderRadius: 'var(--radius-md)' }}>
          Back to Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="blog-detail-page" style={{ background: 'var(--background)', minHeight: '100vh', paddingBottom: '6rem' }}>
      <div className="container" style={{ maxWidth: '840px', margin: '0 auto', padding: '3rem 1.5rem 0 1.5rem' }}>
        {/* Back Link */}
        <Link
          to="/blogs"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--accent)',
            fontWeight: '700',
            textDecoration: 'none',
            fontSize: '0.95rem',
            marginBottom: '2rem'
          }}
        >
          <ArrowLeft size={16} /> Back to all articles
        </Link>

        {/* Title and Meta Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <span style={{
            backgroundColor: 'rgba(220, 38, 38, 0.1)',
            color: 'var(--accent)',
            fontSize: '0.85rem',
            fontWeight: '700',
            padding: '0.3rem 0.9rem',
            borderRadius: '50px',
            display: 'inline-block',
            marginBottom: '1rem'
          }}>
            {blog.category}
          </span>

          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: '1.25', margin: '0 0 1.25rem 0' }}>
            {blog.title}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)', fontWeight: '600' }}>
                <User size={16} color="var(--accent)" /> {blog.author}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Calendar size={15} /> {formatDate(blog.published_at || blog.created_at)}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={15} /> {blog.read_time}
              </span>
            </div>

            <button
              onClick={handleShare}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                padding: '0.4rem 1rem',
                borderRadius: '50px',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Share2 size={15} /> Share Article
            </button>
          </div>
        </motion.div>

        {/* Cover Image */}
        {blog.cover_image_url && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', marginBottom: '2.5rem', boxShadow: '0 15px 35px rgba(0,0,0,0.1)' }}>
            <img src={blog.cover_image_url} alt={blog.title} style={{ width: '100%', maxHeight: '480px', objectFit: 'cover' }} />
          </motion.div>
        )}

        {/* Article Excerpt Banner */}
        {blog.excerpt && (
          <div className="glass" style={{ padding: '1.5rem 2rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--accent)', marginBottom: '2.5rem', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--text-main)', lineHeight: '1.7' }}>
            "{blog.excerpt}"
          </div>
        )}

        {/* Article Body Content */}
        <div style={{ fontSize: '1.1rem', lineHeight: '1.85', color: 'var(--text-main)', whiteSpace: 'pre-line' }}>
          {blog.content}
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
