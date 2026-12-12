import { useState } from 'react';
import { Code, Database, Cpu, Shield, Terminal, Layers } from 'lucide-react';

export default function TechStack() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [hoveredSkill, setHoveredSkill] = useState(null);

  const categories = [
    {
      id: 'languages',
      title: 'Languages',
      icon: <Code size={18} />,
      color: 'var(--neon-cyan)',
      skills: ['Python', 'Java', 'C#', 'C', 'Dart', 'PHP', 'JavaScript', 'SQL'],
    },
    {
      id: 'aiml',
      title: 'AI/ML & Data Science',
      icon: <Cpu size={18} />,
      color: 'var(--neon-pink)',
      skills: [
        'TensorFlow',
        'PyTorch',
        'Scikit-learn',
        'LightGBM',
        'Apache Spark',
        'Transformers',
        'HuggingFace',
        'LangChain',
        'LangGraph',
        'LlamaIndex',
        'Unsloth',
        'VITS',
        'XGBoost',
        'CrewAI',
        'Groq',
        'Gemini',
        'Ollama',
        'OpenCV',
        'Apache Kafka',
      ],
    },
    {
      id: 'ai-automation',
      title: 'AI & Automation',
      icon: <Terminal size={18} />,
      color: 'var(--neon-pink)',
      skills: ['n8n', 'Make', 'Retel.ai', 'Selenium', 'Playwright'],
    },
    {
      id: 'fullstack',
      title: 'FullStack Technologies',
      icon: <Code size={18} />,
      color: 'var(--neon-blue)',
      skills: [
        'FastAPI',
        'Node.js',
        'Django',
        'Streamlit',
        'Next.js',
        'React',
        'Expo (React Native)',
        'Flutter',
        '.NET (C#)',
        'CodeIgniter',
      ],
    },
    {
      id: 'devops',
      title: 'DevOps, MLOps & AIOps',
      icon: <Shield size={18} />,
      color: 'var(--neon-purple)',
      skills: [
        'Docker',
        'GitHub Actions',
        'MLflow',
        'Prometheus',
        'Grafana',
        'Terraform',
        'Ansible',
        'Langfuse',
        'Azure DevOps',
        'Azure Bicep',
        'Weights & Biases (WandB)',
        'Roboflow',
      ],
    },
    {
      id: 'cloud',
      title: 'Databases & Cloud',
      icon: <Database size={18} />,
      color: 'var(--neon-cyan)',
      skills: [
        'MongoDB',
        'PostgreSQL',
        'MySQL',
        'Google Cloud BigQuery',
        'Apache NiFi',
        'ChromaDB',
        'Qdrant',
        'Weaviate',
        'Neo4j',
        'PGvector',
        'Supabase',
        'MinIO S3',
        'Google Cloud (GCP)',
        'Microsoft Azure',
        'Snowflake',
        'Google Vertex AI',
        'Streamlit Cloud',
        'Hugging Face Spaces',
        'Kaggle',
      ],
    },
  ];

  const filteredCategories =
    selectedCategory === 'all'
      ? categories
      : categories.filter((c) => c.id === selectedCategory);

  return (
    <section id="tech" className="section">
      <div className="container">
        <h2 className="section-title">Tech Stack</h2>

        {/* Interactive Filters */}
        <div className="mobile-filters-scroll" style={styles.filters}>
          <button
            onClick={() => setSelectedCategory('all')}
            style={{
              ...styles.filterBtn,
              ...(selectedCategory === 'all' ? styles.activeFilterBtn : {}),
            }}
          >
            <Layers size={14} style={{ marginRight: '6px' }} />
            All Skills
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                ...styles.filterBtn,
                ...(selectedCategory === cat.id
                  ? {
                      borderColor: cat.color,
                      color: cat.color,
                      boxShadow: `0 0 10px ${cat.color}33`,
                      transform: 'translateY(-1px)',
                    }
                  : {}),
              }}
            >
              {cat.icon}
              <span style={{ marginLeft: '6px' }}>{cat.title}</span>
            </button>
          ))}
        </div>

        {/* Full-Width 2-Column Masonry Skills Layout */}
        <div
          className="tech-grid"
          style={{
            ...styles.skillsGrid,
            columnCount: filteredCategories.length === 1 ? 1 : 2,
          }}
        >
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="glass-card"
              style={{
                ...styles.categoryCard,
                borderColor: `rgba(${cat.id === 'aiml' || cat.id === 'ai-automation' ? '255, 0, 127' : '0, 255, 255'}, 0.12)`,
              }}
            >
              <div className="scanline"></div>
              <div style={styles.cardHeader}>
                <span style={{ color: cat.color }}>{cat.icon}</span>
                <h3 style={styles.categoryTitle}>{cat.title}</h3>
              </div>

              <div style={styles.skillsContainer}>
                {cat.skills.map((skill, sIdx) => {
                  const isHovered = hoveredSkill === `${cat.id}-${skill}`;
                  return (
                    <span
                      key={sIdx}
                      onMouseEnter={() => setHoveredSkill(`${cat.id}-${skill}`)}
                      onMouseLeave={() => setHoveredSkill(null)}
                      style={{
                        ...styles.skillBadge,
                        borderColor: isHovered
                          ? cat.color
                          : 'rgba(255, 255, 255, 0.08)',
                        boxShadow: isHovered ? `0 0 12px ${cat.color}` : 'none',
                        color: isHovered ? '#fff' : 'var(--text-muted)',
                        background: isHovered
                          ? 'rgba(255, 255, 255, 0.05)'
                          : 'rgba(0, 0, 0, 0.25)',
                      }}
                    >
                      <span
                        style={{
                          ...styles.badgeDot,
                          backgroundColor: cat.color,
                          boxShadow: `0 0 6px ${cat.color}`,
                        }}
                      ></span>
                      {skill}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  filters: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '2.5rem',
    flexWrap: 'wrap',
  },
  filterBtn: {
    background: 'rgba(0, 0, 0, 0.4)',
    border: '1px solid rgba(0, 255, 255, 0.08)',
    borderRadius: '30px',
    padding: '0.5rem 1.1rem',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
  },
  activeFilterBtn: {
    borderColor: 'var(--neon-cyan)',
    color: 'var(--neon-cyan)',
    boxShadow: '0 0 10px rgba(0, 255, 255, 0.2)',
    transform: 'translateY(-1px)',
  },
  skillsGrid: {
    columnGap: '1.75rem',
    width: '100%',
  },
  categoryCard: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    breakInside: 'avoid',
    pageBreakInside: 'avoid',
    marginBottom: '1.75rem',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.25rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '0.5rem',
  },
  categoryTitle: {
    fontSize: '1.15rem',
    fontWeight: '700',
    color: '#fff',
    letterSpacing: '-0.02em',
  },
  skillsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.65rem',
  },
  skillBadge: {
    border: '1px solid',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.45rem 0.9rem',
    borderRadius: '30px',
    fontSize: '0.8rem',
    fontFamily: 'var(--font-mono)',
    fontWeight: '500',
    cursor: 'default',
    transition: 'all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.2)',
  },
  badgeDot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    display: 'inline-block',
  },
};

const interactiveTechCSS = `
@media (max-width: 991px) {
  .tech-grid {
    column-count: 1 !important;
  }
}
`;
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(interactiveTechCSS));
  document.head.appendChild(style);
}
export { interactiveTechCSS };
