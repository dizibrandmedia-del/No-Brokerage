// src/views/pages/Reels/Reels.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Bookmark, Share2, AlertTriangle, Play, Pause, Music, Eye, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../../controllers/services/supabase';
import { useAuth } from '../../../controllers/context/AuthContext';
import { mapDbReelToUi } from '../../../controllers/services/dbMapping';
import { SERVICE_AREA_PINCODES } from '../../../controllers/utils/locationValidator';
import Button from '../../components/Button/Button';
import './Reels.css';

const Reels = () => {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [playStates, setPlayStates] = useState({}); // { [reelId]: boolean }
  const [showPlayOverlay, setShowPlayOverlay] = useState({}); // { [reelId]: boolean }

  // Report Modal states
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReelId, setReportReelId] = useState('');
  const [reportReason, setReportReason] = useState('');

  // Toast alert
  const [toastMessage, setToastMessage] = useState('');

  const { user, openLoginPopup } = useAuth();
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const videoRefs = useRef({});
  const audioPlayersRef = useRef({});
  const observerRef = useRef(null);

  // Fetch Reels from database
  useEffect(() => {
    const fetchReels = async () => {
      setLoading(true);
      try {
        const { data: dbReels, error } = await supabase
          .from('property_reels')
          // Public reels of approved listings inside the service area: the
          // same rule the mobile app uses. The database enforces the first
          // two as well.
          .select('*, properties!inner(*, users(*))')
          .eq('status', 'active')
          .eq('properties.status', 'approved')
          .in('properties.pincode', SERVICE_AREA_PINCODES)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching reels:', error);
          return;
        }

        let likedReelIds = [];
        let savedReelIds = [];
        if (user) {
          const [likesRes, savesRes] = await Promise.all([
            supabase.from('property_reel_likes').select('reel_id').eq('user_id', user.id),
            supabase.from('property_reel_saves').select('reel_id').eq('user_id', user.id),
          ]);
          if (likesRes.data) likedReelIds = likesRes.data.map((l) => l.reel_id);
          if (savesRes.data) savedReelIds = savesRes.data.map((s) => s.reel_id);
        }

        const mappedReels = (dbReels || []).map((reel) =>
          mapDbReelToUi(reel, likedReelIds, savedReelIds)
        );
        setReels(mappedReels);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReels();

    return () => {
      Object.values(audioPlayersRef.current).forEach((audio) => {
        audio.pause();
      });
      audioPlayersRef.current = {};
    };
  }, [user]);

  // Set up intersection observer to track active reel
  useEffect(() => {
    if (loading || reels.length === 0) return;

    const options = {
      root: containerRef.current,
      rootMargin: '0px',
      threshold: 0.6,
    };

    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = parseInt(entry.target.getAttribute('data-index'), 10);
          setActiveReelIndex(index);
        }
      });
    }, options);

    const children = containerRef.current?.children;
    if (children) {
      for (let i = 0; i < children.length; i++) {
        observerRef.current.observe(children[i]);
      }
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loading, reels]);

  // Play active reel and stop others
  useEffect(() => {
    if (reels.length === 0) return;

    reels.forEach((reel, index) => {
      const video = videoRefs.current[reel.id];
      let audio = audioPlayersRef.current[reel.id];
      const isActive = index === activeReelIndex;

      if (isActive) {
        if (!audio && reel.music_url) {
          audio = new Audio(reel.music_url);
          audio.loop = true;
          audioPlayersRef.current[reel.id] = audio;
        }

        setPlayStates((prev) => ({ ...prev, [reel.id]: true }));
        if (video) {
          video.currentTime = 0;
          video.play().catch((e) => console.log('Autoplay video error:', e));
        }
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch((e) => console.log('Autoplay audio error:', e));
        }

        // Counted once per signed-in viewer, by the database.
        if (user) {
          supabase
            .rpc('increment_reel_views', { r_reel_id: reel.id })
            .then(({ error }) => {
              if (error) console.error('Error counting reel view:', error);
            });
        }
      } else {
        setPlayStates((prev) => ({ ...prev, [reel.id]: false }));
        if (video) video.pause();
        if (audio) audio.pause();
      }
    });
  }, [activeReelIndex, reels, user]);

  const togglePlayState = (reelId) => {
    const isPlaying = playStates[reelId] ?? true;
    const video = videoRefs.current[reelId];
    const audio = audioPlayersRef.current[reelId];

    if (isPlaying) {
      if (video) video.pause();
      if (audio) audio.pause();
      setPlayStates((prev) => ({ ...prev, [reelId]: false }));
      setShowPlayOverlay((prev) => ({ ...prev, [reelId]: 'pause' }));
    } else {
      if (video) video.play().catch((e) => console.log(e));
      if (audio) audio.play().catch((e) => console.log(e));
      setPlayStates((prev) => ({ ...prev, [reelId]: true }));
      setShowPlayOverlay((prev) => ({ ...prev, [reelId]: 'play' }));
    }

    setTimeout(() => {
      setShowPlayOverlay((prev) => ({ ...prev, [reelId]: null }));
    }, 800);
  };

  const handleLike = async (reelId, isCurrentlyLiked) => {
    if (!user) {
      openLoginPopup();
      return;
    }

    setReels((prev) =>
      prev.map((r) => {
        if (r.id === reelId) {
          return {
            ...r,
            isLiked: !isCurrentlyLiked,
            likes_count: isCurrentlyLiked
              ? Math.max(0, r.likes_count - 1)
              : r.likes_count + 1,
          };
        }
        return r;
      })
    );

    try {
      if (isCurrentlyLiked) {
        await supabase
          .from('property_reel_likes')
          .delete()
          .eq('reel_id', reelId)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('property_reel_likes')
          .insert({ reel_id: reelId, user_id: user.id });
      }
    } catch (e) {
      console.error(e);
      setReels((prev) =>
        prev.map((r) => {
          if (r.id === reelId) {
            return {
              ...r,
              isLiked: isCurrentlyLiked,
              likes_count: isCurrentlyLiked
                ? r.likes_count + 1
                : Math.max(0, r.likes_count - 1),
            };
          }
          return r;
        })
      );
    }
  };

  const handleSave = async (reelId, isCurrentlySaved) => {
    if (!user) {
      openLoginPopup();
      return;
    }

    setReels((prev) =>
      prev.map((r) => {
        if (r.id === reelId) {
          return {
            ...r,
            isSaved: !isCurrentlySaved,
            saves_count: isCurrentlySaved
              ? Math.max(0, r.saves_count - 1)
              : r.saves_count + 1,
          };
        }
        return r;
      })
    );

    try {
      if (isCurrentlySaved) {
        await supabase
          .from('property_reel_saves')
          .delete()
          .eq('reel_id', reelId)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('property_reel_saves')
          .insert({ reel_id: reelId, user_id: user.id });
      }
    } catch (e) {
      console.error(e);
      setReels((prev) =>
        prev.map((r) => {
          if (r.id === reelId) {
            return {
              ...r,
              isSaved: isCurrentlySaved,
              saves_count: isCurrentlySaved
                ? r.saves_count + 1
                : Math.max(0, r.saves_count - 1),
            };
          }
          return r;
        })
      );
    }
  };

  const handleShare = (reel) => {
    const shareUrl = `${window.location.origin}/property/${reel.property_id}`;
    navigator.clipboard.writeText(shareUrl);
    showToast('Link copied to clipboard!');
    if (user) {
      supabase.rpc('increment_reel_shares', { r_reel_id: reel.id }).then(() => {});
    }
  };

  const openReportModal = (reelId) => {
    if (!user) {
      openLoginPopup();
      return;
    }
    setReportReelId(reelId);
    setReportReason('');
    setIsReportModalOpen(true);
  };

  const submitReport = async () => {
    if (!reportReason.trim()) return;

    try {
      const { error } = await supabase.from('reel_reports').insert({
        reel_id: reportReelId,
        user_id: user.id,
        reason: reportReason.trim(),
      });

      // One report per person per reel: a repeat is already on file.
      if (error && error.code !== '23505') {
        alert('Failed to submit report. Please try again.');
      } else {
        showToast('Thank you. Complaint registered.');
        setIsReportModalOpen(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleContactOwner = async (reel) => {
    if (!user) {
      openLoginPopup();
      return;
    }

    const propertyId = reel.property_id;
    const sellerId = reel.owner_id;

    if (user.id === sellerId) {
      showToast('This is your own listing!');
      return;
    }

    try {
      const { data: existingChat, error: findError } = await supabase
        .from('chats')
        .select('id')
        .eq('property_id', propertyId)
        .eq('buyer_id', user.id)
        .eq('seller_id', sellerId)
        .maybeSingle();

      if (findError) {
        console.error(findError);
        return;
      }

      if (existingChat) {
        navigate(`/chat?id=${existingChat.id}`);
      } else {
        const { data: newChat, error: createError } = await supabase
          .from('chats')
          .insert({
            property_id: propertyId,
            buyer_id: user.id,
            seller_id: sellerId,
          })
          .select('id')
          .single();

        if (createError) {
          alert('Failed to initiate chat: ' + createError.message);
        } else if (newChat) {
          navigate(`/chat?id=${newChat.id}`);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 2000);
  };

  return (
    <div className="reels-page">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            className="toast glass"
            style={{
              position: 'fixed',
              bottom: '5rem',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 9999,
              padding: '0.75rem 1.5rem',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(15, 23, 42, 0.9)',
              color: 'white',
              fontWeight: '600',
            }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div style={{ color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              border: '4px solid rgba(255,255,255,0.2)',
              borderTopColor: 'var(--accent)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
          <p>Loading walkthroughs...</p>
        </div>
      ) : reels.length === 0 ? (
        <div style={{ color: 'white', textAlign: 'center', padding: '2rem' }}>
          <Info size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No property reels uploaded yet!</h3>
          <p className="text-muted" style={{ marginTop: '0.5rem' }}>
            Be the first to list a property with a walkthrough video!
          </p>
        </div>
      ) : (
        <div className="reels-container" ref={containerRef}>
          {reels.map((reel, index) => {
            const isPlaying = playStates[reel.id] ?? false;
            const overlayState = showPlayOverlay[reel.id];

            return (
              <div className="reel-item" key={reel.id} data-index={index}>
                <div className="reel-media-wrapper" onClick={() => togglePlayState(reel.id)}>
                  {reel.video_url ? (
                    <video
                      src={reel.video_url}
                      className="reel-video"
                      ref={(el) => (videoRefs.current[reel.id] = el)}
                      loop
                      playsInline
                      muted
                    />
                  ) : (
                    <img
                      src={reel.thumbnail_url}
                      alt="Cover Preview"
                      className="reel-image"
                      loading="lazy"
                      decoding="async"
                    />
                  )}

                  <AnimatePresence>
                    {overlayState && (
                      <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1.2, opacity: 1 }}
                        exit={{ scale: 1.5, opacity: 0 }}
                        className="reel-play-overlay visible"
                      >
                        {overlayState === 'play' ? (
                          <Play size={44} fill="white" />
                        ) : (
                          <Pause size={44} fill="white" />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="reel-hud-gradient"></div>

                <div className="reel-hud">
                  <div className="reel-hud-content">
                    <div className="reel-left-hud">
                      <div className="reel-owner-info">
                        <img
                          src={
                            reel.property?.owner_id === user?.id
                              ? user?.profile_picture_url || 'https://via.placeholder.com/150'
                              : 'https://via.placeholder.com/150'
                          }
                          alt="Owner"
                          className="reel-owner-avatar"
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="reel-owner-name">@{reel.property?.builder || 'owner'}</span>
                      </div>

                      <div className="reel-caption">{reel.caption}</div>

                      {reel.property && (
                        <div className="reel-property-tag glass">
                          <Eye size={14} />
                          {reel.property.price} • {reel.property.location.split(',')[0]}
                        </div>
                      )}

                      {reel.music_url && (
                        <div className="reel-music-tag">
                          <Music size={14} />
                          <div className="reel-music-text" style={{ display: 'inline-flex', gap: '2rem' }}>
                            <span>{reel.music_title}</span>
                            <span>{reel.music_title}</span>
                          </div>
                        </div>
                      )}

                      <div className="reel-hud-ctas">
                        <Button
                          variant="accent"
                          size="small"
                          magnetic
                          onClick={() => navigate(`/property/${reel.property_id}`)}
                          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                        >
                          View Property
                        </Button>
                        <Button
                          variant="outline"
                          size="small"
                          magnetic
                          onClick={() => handleContactOwner(reel)}
                          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', color: 'white', borderColor: 'white' }}
                        >
                          Contact Owner
                        </Button>
                      </div>
                    </div>

                    <div className="reel-right-hud">
                      <motion.button
                        className={`reel-action-btn ${reel.isLiked ? 'active' : ''}`}
                        onClick={() => handleLike(reel.id, reel.isLiked)}
                        whileTap={{ scale: 0.75 }}
                      >
                        <div className="reel-action-icon-wrap">
                          <Heart
                            size={24}
                            fill={reel.isLiked ? '#ef4444' : 'none'}
                            stroke={reel.isLiked ? '#ef4444' : 'currentColor'}
                          />
                        </div>
                        <span className="reel-action-label">{reel.likes_count}</span>
                      </motion.button>

                      <motion.button
                        className={`reel-action-btn ${reel.isSaved ? 'active' : ''}`}
                        onClick={() => handleSave(reel.id, reel.isSaved)}
                        whileTap={{ scale: 0.75 }}
                      >
                        <div className="reel-action-icon-wrap">
                          <Bookmark
                            size={24}
                            fill={reel.isSaved ? '#f59e0b' : 'none'}
                            stroke={reel.isSaved ? '#f59e0b' : 'currentColor'}
                          />
                        </div>
                        <span className="reel-action-label">{reel.saves_count}</span>
                      </motion.button>

                      <motion.button
                        className="reel-action-btn"
                        whileTap={{ scale: 0.75 }}
                        onClick={() => handleShare(reel)}
                      >
                        <div className="reel-action-icon-wrap">
                          <Share2 size={24} />
                        </div>
                        <span className="reel-action-label">Share</span>
                      </motion.button>

                      <motion.button
                        className="reel-action-btn"
                        whileTap={{ scale: 0.75 }}
                        onClick={() => openReportModal(reel.id)}
                      >
                        <div className="reel-action-icon-wrap" style={{ color: '#ef4444' }}>
                          <AlertTriangle size={24} />
                        </div>
                        <span className="reel-action-label" style={{ color: '#ef4444' }}>
                          Report
                        </span>
                      </motion.button>

                      {reel.music_url && (
                        <div className={`reel-music-disc ${isPlaying ? 'playing' : ''}`}>
                          <Music size={16} color="white" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Report Modal */}
      <AnimatePresence>
        {isReportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setIsReportModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.88, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.88, y: 20 }}
              className="modal-content glass-dark"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Report Property Reel</h3>
                <button className="modal-close-btn" onClick={() => setIsReportModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <label style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>
                Reason for report
              </label>
              <textarea
                className="modal-textarea"
                placeholder="Tell us what is wrong with this walkthrough (e.g. misleading information, offensive content, incorrect pricing)..."
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                required
              />

              <div className="modal-actions">
                <Button variant="outline" onClick={() => setIsReportModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={submitReport} disabled={!reportReason.trim()}>
                  Submit Report
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Reels;
