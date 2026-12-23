// src/views/pages/Builders/Builders.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '../../components/Button/Button';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import TiltCard from '../../components/Motion/TiltCard';
import SplitText from '../../components/Motion/SplitText';
import { useLeadContext } from '../../../controllers/context/LeadContext';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';
import { supabase } from '../../../controllers/services/supabase';

const Builders = () => {
  const { openPopup } = useLeadContext();
  const [builderProjects, setBuilderProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBuilderProjects = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('builder_projects')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) {
          console.error('Error fetching builder projects:', error);
        } else {
          const mapped = (data || []).map((p) => ({
            id: p.id,
            projectName: p.project_name,
            builder: p.builder,
            location: p.location,
            startingPrice: p.starting_price,
            image: p.image_url,
          }));
          setBuilderProjects(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBuilderProjects();
  }, []);

  return (
    <div className="builders-page">
      <div style={{ background: 'var(--primary)', color: 'white', padding: '5rem 0', textAlign: 'center' }}>
        <div className="container">
          <SplitText
            text="Top Builders & Projects"
            className="hero-title"
            style={{ fontSize: '3rem', color: 'white', marginBottom: '1rem' }}
          />
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)' }}
          >
            Invest in verified premium developments
          </motion.p>
        </div>
      </div>

      <div className="container section-padding">
        {loading ? (
          <div className="projects-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="skeleton-shimmer" style={{ height: '340px', borderRadius: 'var(--radius-xl)' }} />
            ))}
          </div>
        ) : (
          <div className="projects-grid">
            {builderProjects.map((project, idx) => (
              <ScrollReveal key={project.id} direction="up" delay={idx * 0.08}>
                <TiltCard maxTilt={8} className="project-card">
                  <motion.div
                    className="project-bg"
                    style={{ backgroundImage: `url(${project.image})` }}
                    whileHover={{ scale: 1.08 }}
                    transition={{ duration: 0.6 }}
                  />
                  <div className="project-overlay">
                    <h3 className="project-title">{project.projectName}</h3>
                    <div className="project-builder">By {project.builder}</div>
                    <div className="project-price">Starting from {project.startingPrice}</div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Button
                        variant="primary"
                        magnetic
                        style={{ flex: 1, padding: '0.5rem' }}
                        onClick={() =>
                          openPopup(`Enquire for ${project.projectName}`, LEAD_SOURCES.PROPERTY_ENQUIRY, LEAD_TYPES.BUILDER)
                        }
                      >
                        Enquire Now
                      </Button>
                    </div>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      <ScrollReveal direction="up">
        <div className="section-padding text-center" style={{ background: 'var(--surface)' }}>
          <div className="container">
            <h2 style={{ marginBottom: '1rem' }}>Are you a Builder?</h2>
            <p style={{ marginBottom: '2rem', color: 'var(--text-muted)' }}>
              List your projects on NOBROKERAGE and get highly qualified leads with zero commission.
            </p>
            <Button
              variant="accent"
              magnetic
              onClick={() => openPopup('Become a Builder Partner', LEAD_SOURCES.BUILDER_JOIN, LEAD_TYPES.BUILDER)}
            >
              Partner With Us
            </Button>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default Builders;
