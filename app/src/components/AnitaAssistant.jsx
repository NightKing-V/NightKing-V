import { useState, useRef, useEffect } from 'react';
import { Send, X, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import AnitaAvatar from './AnitaAvatar';

const QUICK_PROMPTS = [
  "What does Valenteno do at Newnop?",
  "Tell me about his top AI/ML projects",
  "What is his current focus & tech stack?",
];

const ANITA_EMOTES = ['✨', '💡', '⚡', '🤖', '🎵', '🚀'];

const ANITA_TIPS = [
  "Hey, did you know Valenteno is currently an Associate AI/ML Engineer at Newnop, designing production AI systems & agentic workflows across South Korea and Sri Lanka?",
  "At WaveSkill, he built AI financial document extraction pipelines with hybrid OCR & multimodal LLMs, plus a fundamental analysis engine for CSE filings.",
  "You might find this cool — at AiRentoSoft, he built a YOLO Vehicle Damage Detection system on Hugging Face Spaces, automated US B2B lead scraping, and shipped their v2.0 mobile app.",
  "Here's a neat highlight: at Residue Solutions, he led a 5-member AI intern team to architect FashionHub.ai with ReAct DAG agents, Kafka streaming, Weaviate, and Google Vertex AI Virtual Try-On.",
  "Fun little backstory — he started his IT journey in 2022 as a System Support Officer at Mercantile Investments FPLC, handling enterprise hardware diagnostics and networking.",
  "If you're wondering what he's focused on right now: Agentic AI, AI Governance & Security, and Edge AI — backed by full-stack and distributed data engineering.",
  "Guess what? He holds a First Class Honours degree in CS from the University of Plymouth and is completing a second honours degree in Information Systems at USJ!",
  "Oh, also — he published his deep learning musical chord recognition paper at NSRSIT'25 and released the open-source accordo.ai Python package on PyPI (>80% accuracy).",
  "Check out BedSense AI — it combines YOLO-World, YOLO-Pose, and Qwen 2.5-VL via LangGraph, hitting 100% bed-exit precision & recall with a 3.9s duration error.",
  "On the data engineering side, he built a Real-Time Fraud Prevention pipeline using Spark 3.5, Kafka, NiFi, and LightGBM — pruning 339 features from 590k+ records to score under 50ms.",
  "Want to hear something awesome? He built a phonetic dataset from scratch and trained a custom research-grade Sinhala Coqui VITS TTS model on Kaggle dual T4 GPUs.",
  "He also built TOGO, a live multi-agent e-commerce shopping assistant for baby care products using CrewAI, LangGraph, PostgreSQL, and Langfuse observability.",
  "Ask me about Univize — a full-stack university social app he led using Django, FastAPI, Next.js, Neo4j, and Redis, provisioned on Azure with GitHub Actions & Bicep.",
  "In medical imaging, he trained 2D and 3D U-Net brain tumour segmentation models in PyTorch & TensorFlow across MRI datasets, achieving ~90% segmentation accuracy.",
  "He even engineered a Vision Reasoning Surveillance System pairing live RTSP YOLO detection with multimodal LLM reasoning to send instant threat alerts via Telegram.",
  "Need an example of his full-stack AI work? His Weekly Report Generator combines React 19, FastAPI, MongoDB, and a LangGraph assistant with RBAC and rolling 5-response memory.",
  "Here's a fun fact: when not coding AI systems, Valenteno plays bass professionally with In the Zone — and previously served as Choir & Music Director at NSBM!",
  "If you want to dive deeper into any of these projects, his GitHub stats, or his tech stack across PyTorch, FastAPI, Spark, and Docker, just click me and ask!",
];

const WELCOME_BUBBLE_TEXT =
  "Hey there! I'm Anita, Valenteno's AI assistant. Feel free to click me anytime if you'd like to explore his projects, metrics, and experience!";

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm **Anita 1.0**, Valenteno's AI assistant. Ask me anything about his work at **Newnop** & **WaveSkill**, his AI/ML projects, research, or tech stack!",
};

function renderFormattedText(text) {
  const lines = text.split('\n');
  return lines.map((line, lIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+)/g);
    return (
      <span key={lIdx}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} style={{ color: '#fff', fontWeight: 700 }}>
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={pIdx}
                style={{
                  background: 'rgba(0, 255, 255, 0.1)',
                  color: 'var(--neon-cyan)',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82em',
                }}
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (/^https?:\/\//.test(part)) {
            return (
              <a
                key={pIdx}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--neon-cyan)', textDecoration: 'underline' }}
              >
                {part}
              </a>
            );
          }
          return part;
        })}
        {lIdx < lines.length - 1 && <br />}
      </span>
    );
  });
}

export default function AnitaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversationId, setConversationId] = useState('');
  const [tipIndex, setTipIndex] = useState(-1);
  const [showTip, setShowTip] = useState(false);
  const [isLauncherThinking, setIsLauncherThinking] = useState(true);
  const [isLauncherSpeaking, setIsLauncherSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [tipDismissed, setTipDismissed] = useState(false);
  const [currentEmote, setCurrentEmote] = useState('👋');
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 640
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const userIdRef = useRef(
    `visitor-${Math.random().toString(36).slice(2, 10)}`
  );
  const messagesEndRef = useRef(null);
  const abortRef = useRef(null);
  const audioRef = useRef(null);
  const pendingAudioRef = useRef(null);
  const welcomedRef = useRef(false);
  const voiceEnabledRef = useRef(voiceEnabled);
  const spaceTimerRef = useRef(null);
  const thinkTimerRef = useRef(null);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (!voiceEnabled && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsLauncherSpeaking(false);
    }
  }, [voiceEnabled]);

  const stopActivePlayback = () => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsLauncherSpeaking(false);
  };

  const stopAudio = () => {
    stopActivePlayback();
    pendingAudioRef.current = null;
  };

  const clearCycleTimers = () => {
    if (spaceTimerRef.current) {
      clearTimeout(spaceTimerRef.current);
      spaceTimerRef.current = null;
    }
    if (thinkTimerRef.current) {
      clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
  };

  const playClip = (src, onDone) => {
    if (!voiceEnabledRef.current) {
      if (onDone) onDone(false);
      return;
    }
    stopActivePlayback();
    const audio = new Audio(src);
    audio.volume = 0.85;
    audioRef.current = audio;
    audio.onplay = () => {
      setAutoplayBlocked(false);
      setIsLauncherSpeaking(true);
    };
    audio.onended = () => {
      setIsLauncherSpeaking(false);
      if (onDone) onDone(true);
    };
    audio.onerror = () => {
      setIsLauncherSpeaking(false);
      if (onDone) onDone(false);
    };
    audio.play().catch(() => {
      // Browser blocked autoplay before user gesture; preserve welcome if queued
      if (!pendingAudioRef.current) {
        pendingAudioRef.current = { src, onDone };
      }
      setAutoplayBlocked(true);
      setIsLauncherSpeaking(false);
      if (onDone) onDone(false);
    });
  };

  // Unlock queued welcome/tip audio on first user interaction if autoplay was blocked
  useEffect(() => {
    const unlock = () => {
      if (pendingAudioRef.current && voiceEnabledRef.current && !isOpen) {
        const queued = pendingAudioRef.current;
        pendingAudioRef.current = null;
        setAutoplayBlocked(false);
        clearCycleTimers();
        if (queued.src.includes('welcome.wav')) {
          setTipIndex(-1);
          setShowTip(true);
          setIsLauncherThinking(false);
        }
        playClip(queued.src, queued.onDone);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen || tipDismissed) {
      setIsLauncherThinking(false);
      clearCycleTimers();
      stopAudio();
      return;
    }

    let cancelled = false;

    const hideBubbleAfterDelay = (ms) => {
      if (thinkTimerRef.current) clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = setTimeout(() => {
        if (!cancelled) setShowTip(false);
      }, ms);
    };

    const scheduleNextTip = (delayMs = 30000) => {
      if (cancelled) return;
      clearCycleTimers();
      // Keep the finished fact bubble visible briefly, then fade out
      hideBubbleAfterDelay(3000);

      spaceTimerRef.current = setTimeout(() => {
        if (cancelled) return;
        setShowTip(false);
        setIsLauncherThinking(true);
        thinkTimerRef.current = setTimeout(() => {
          if (cancelled) return;
          let nextIdx = 0;
          setTipIndex((prev) => {
            nextIdx = Math.floor(Math.random() * ANITA_TIPS.length);
            if (nextIdx === prev) nextIdx = (prev + 1) % ANITA_TIPS.length;
            return nextIdx;
          });
          setCurrentEmote(
            ANITA_EMOTES[Math.floor(Math.random() * ANITA_EMOTES.length)]
          );
          setIsLauncherThinking(false);
          setShowTip(true);

          // Sync Talking animation with audio, then 30s quiet space before next dialog
          playClip(`/audio/anita/tip-${nextIdx}.wav`, (played) => {
            if (played) {
              scheduleNextTip(30000);
            } else {
              // Muted or autoplay-blocked: hold bubble for 7s, then 30s quiet space
              hideBubbleAfterDelay(7000);
              spaceTimerRef.current = setTimeout(() => scheduleNextTip(0), 37000);
            }
          });
        }, 7000);
      }, delayMs);
    };

    // Always greet with welcome first on site visit (Thinking -> Welcome + Talking -> Idle)
    thinkTimerRef.current = setTimeout(() => {
      if (cancelled) return;
      setIsLauncherThinking(false);
      setShowTip(true);

      if (!welcomedRef.current) {
        welcomedRef.current = true;
        setTipIndex(-1);
        playClip('/audio/anita/welcome.wav', (played) => {
          if (played) {
            scheduleNextTip(30000);
          } else {
            hideBubbleAfterDelay(7000);
            spaceTimerRef.current = setTimeout(() => scheduleNextTip(0), 37000);
          }
        });
      } else {
        const randIdx = Math.floor(Math.random() * ANITA_TIPS.length);
        setTipIndex(randIdx);
        playClip(`/audio/anita/tip-${randIdx}.wav`, (played) => {
          if (played) {
            scheduleNextTip(30000);
          } else {
            hideBubbleAfterDelay(7000);
            spaceTimerRef.current = setTimeout(() => scheduleNextTip(0), 37000);
          }
        });
      }
    }, 7000);

    return () => {
      cancelled = true;
      clearCycleTimers();
      stopAudio();
    };
  }, [isOpen, tipDismissed]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    setMessages([INITIAL_MESSAGE]);
    setConversationId('');
    setIsThinking(false);
    setIsSpeaking(false);
  };

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || isThinking || isSpeaking) return;

    setInput('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: query };
    const assistantId = `a-${Date.now() + 1}`;

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setIsThinking(true);
    setIsSpeaking(false);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          inputs: {},
          query,
          response_mode: 'streaming',
          conversation_id: conversationId,
          user: userIdRef.current,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';

      // Handle non-streaming JSON fallback if upstream returns JSON
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (data.conversation_id) setConversationId(data.conversation_id);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: data.answer || data.error || 'No response received.' }
              : m
          )
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let startedSpeaking = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const lines = evt.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const raw = line.slice(5).trim();
            if (!raw || raw === '[DONE]') continue;

            try {
              const payload = JSON.parse(raw);
              if (payload.conversation_id) {
                setConversationId(payload.conversation_id);
              }
              if (
                (payload.event === 'message' || payload.event === 'agent_message') &&
                typeof payload.answer === 'string'
              ) {
                if (!startedSpeaking) {
                  startedSpeaking = true;
                  setIsThinking(false);
                  setIsSpeaking(true);
                }
                accumulated += payload.answer;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: accumulated } : m
                  )
                );
              } else if (payload.event === 'error') {
                throw new Error(payload.message || 'Dify stream error');
              }
            } catch {
              // Ignore partial JSON frames
            }
          }
        }
      }

      if (!accumulated) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: "I couldn't generate a response right now. Please try again!" }
              : m
          )
        );
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  "I'm having trouble reaching my AI brain right now — please try again in a moment! Meanwhile, feel free to explore Valenteno's **Projects**, **Experience**, or reach out via the **Contact** section.",
              }
            : m
        )
      );
    } finally {
      setIsThinking(false);
      setIsSpeaking(false);
      abortRef.current = null;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      style={{
        ...styles.wrapper,
        ...(isMobile && isOpen
          ? { top: 0, left: 0, right: 0, bottom: 0 }
          : isMobile
            ? { bottom: '12px', right: '12px' }
            : {}),
      }}
    >
      {isOpen && (
        <div
          className="anita-drawer"
          style={{
            ...styles.drawer,
            ...(isMobile
              ? {
                  width: '100vw',
                  maxWidth: '100vw',
                  height: '100dvh',
                  maxHeight: '100dvh',
                  borderRadius: 0,
                  border: 'none',
                }
              : {}),
          }}
        >
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <div
                style={{
                  ...styles.headerAvatarWrap,
                  ...(isMobile ? { width: '44px', height: '44px' } : {}),
                }}
              >
                <AnitaAvatar
                  size={isMobile ? 44 : 54}
                  isThinking={isThinking}
                  isSpeaking={isSpeaking}
                />
              </div>
              <div>
                <div style={styles.headerTitle}>
                  <span>ANITA 1.0</span>
                  <span style={styles.aiTag}>AI</span>
                </div>
                <div style={styles.statusRow}>
                  <span
                    style={{
                      ...styles.statusDot,
                      backgroundColor: isThinking
                        ? 'var(--neon-purple)'
                        : isSpeaking
                          ? 'var(--neon-pink)'
                          : 'var(--neon-cyan)',
                      boxShadow: `0 0 8px ${
                        isThinking
                          ? 'var(--neon-purple)'
                          : isSpeaking
                            ? 'var(--neon-pink)'
                            : 'var(--neon-cyan)'
                      }`,
                    }}
                  />
                  <span style={styles.statusText}>
                    {isThinking
                      ? 'PROCESSING NEURAL QUERY...'
                      : isSpeaking
                        ? 'TRANSMITTING RESPONSE...'
                        : 'ONLINE // ASK ABOUT VALENTENO'}
                  </span>
                </div>
              </div>
            </div>

            <div style={styles.headerActions}>
              <button
                onClick={handleReset}
                style={styles.iconBtn}
                title="New conversation"
                aria-label="Reset conversation"
              >
                <RotateCcw size={15} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                style={styles.iconBtn}
                title="Close Anita"
                aria-label="Close chat"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={styles.messages}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  ...styles.msgRow,
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    ...styles.bubble,
                    ...(msg.role === 'user' ? styles.userBubble : styles.botBubble),
                  }}
                >
                  {msg.content ? (
                    renderFormattedText(msg.content)
                  ) : (
                    <span style={styles.typingDots}>Thinking...</span>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div style={styles.quickPrompts}>
                {QUICK_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(prompt)}
                    className="anita-chip"
                    style={styles.chip}
                  >
                    <Sparkles size={12} style={{ color: 'var(--neon-cyan)', flexShrink: 0 }} />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={styles.inputBar}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Anita 1.0 about Valenteno..."
              style={styles.input}
              disabled={isThinking || isSpeaking}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isThinking || isSpeaking}
              style={{
                ...styles.sendBtn,
                opacity: !input.trim() || isThinking || isSpeaking ? 0.45 : 1,
              }}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Floating 3D Avatar Launcher + Random Tip Speech Bubble */}
      {!isOpen && (
        <div style={styles.launcherArea}>
          {!tipDismissed && (
            <div
              className="anita-tip-bubble"
              onClick={() => setIsOpen(true)}
              style={{
                ...styles.tipBubble,
                ...(isMobile
                  ? {
                      maxWidth: '205px',
                      padding: '7px 22px 7px 10px',
                    }
                  : {}),
                opacity: showTip ? 1 : 0,
                transform: showTip ? 'translateY(0)' : 'translateY(6px)',
                pointerEvents: showTip ? 'auto' : 'none',
              }}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setTipDismissed(true);
                }}
                style={styles.tipClose}
                aria-label="Dismiss tip"
                title="Dismiss"
              >
                ×
              </button>
              <div style={styles.tipHeader}>
                {tipIndex === -1 ? 'ANITA 1.0 // WELCOME' : 'ANITA 1.0 // TIP'}
                {autoplayBlocked && voiceEnabled && (
                  <span style={{ color: 'var(--neon-pink)', marginLeft: '6px' }}>
                    • CLICK TO HEAR
                  </span>
                )}
              </div>
              <div style={styles.tipText}>
                {tipIndex === -1 ? WELCOME_BUBBLE_TEXT : ANITA_TIPS[tipIndex]}
              </div>
              <div style={styles.tipTail} />
            </div>
          )}

          <button
            onClick={() => setIsOpen(true)}
            onMouseEnter={() => {
              setIsHovered(true);
              setCurrentEmote('👋');
            }}
            onMouseLeave={() => setIsHovered(false)}
            className="anita-launcher"
            style={styles.launcher}
            aria-label="Open Anita 1.0 AI Assistant"
            title="Chat with Anita 1.0"
          >
            <div style={styles.fullBodyWrap}>
              <AnitaAvatar
                size={isMobile ? 125 : 215}
                variant="fullbody"
                isThinking={isLauncherThinking}
                isSpeaking={isHovered || isLauncherSpeaking}
                emote={currentEmote}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '4px' : '6px' }}>
              <span
                style={{
                  ...styles.launcherBadge,
                  ...(isMobile ? { fontSize: '0.6rem', padding: '2px 7px' } : {}),
                }}
              >
                <span className="pulsing-dot" style={{ width: '6px', height: '6px' }} />
                ANITA 1.0
              </span>
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  setVoiceEnabled((v) => !v);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation();
                    e.preventDefault();
                    setVoiceEnabled((v) => !v);
                  }
                }}
                style={{
                  ...styles.voiceToggle,
                  ...(isMobile ? { width: '20px', height: '20px' } : {}),
                }}
                title={voiceEnabled ? 'Mute Anita voice' : 'Unmute Anita voice'}
                aria-label={voiceEnabled ? 'Mute Anita voice' : 'Unmute Anita voice'}
              >
                {voiceEnabled ? <Volume2 size={isMobile ? 10 : 12} /> : <VolumeX size={isMobile ? 10 : 12} />}
              </span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    position: 'fixed',
    bottom: '22px',
    right: '22px',
    zIndex: 1000,
    fontFamily: 'var(--font-main)',
  },
  launcherArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '10px',
  },
  tipBubble: {
    position: 'relative',
    maxWidth: '245px',
    padding: '9px 24px 9px 12px',
    borderRadius: '12px',
    background: 'rgba(6, 10, 22, 0.92)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: '1px solid rgba(0, 255, 255, 0.35)',
    boxShadow: '0 8px 26px rgba(0, 0, 0, 0.65), 0 0 16px rgba(0, 255, 255, 0.14)',
    cursor: 'pointer',
    transition: 'opacity 0.4s ease, transform 0.4s ease, border-color 0.2s ease',
  },
  tipHeader: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.6rem',
    fontWeight: 700,
    letterSpacing: '0.8px',
    color: 'var(--neon-cyan)',
    marginBottom: '3px',
  },
  tipText: {
    fontSize: '0.76rem',
    lineHeight: '1.4',
    color: '#e2e8f0',
  },
  tipClose: {
    position: 'absolute',
    top: '4px',
    right: '6px',
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    lineHeight: 1,
    cursor: 'pointer',
    padding: '2px',
  },
  tipTail: {
    position: 'absolute',
    bottom: '-6px',
    right: '30px',
    width: '10px',
    height: '10px',
    background: 'rgba(6, 10, 22, 0.92)',
    borderRight: '1px solid rgba(0, 255, 255, 0.35)',
    borderBottom: '1px solid rgba(0, 255, 255, 0.35)',
    transform: 'rotate(45deg)',
  },
  launcher: {
    position: 'relative',
    background: 'none',
    border: 'none',
    outline: 'none',
    padding: 0,
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  fullBodyWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.25s ease',
    filter: 'drop-shadow(0 0 16px rgba(0, 255, 255, 0.28))',
  },
  launcherBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '2px 9px',
    borderRadius: '999px',
    background: 'rgba(5, 8, 20, 0.92)',
    border: '1px solid rgba(0, 255, 255, 0.45)',
    color: 'var(--neon-cyan)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.68rem',
    fontWeight: 700,
    letterSpacing: '0.8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.6)',
  },
  voiceToggle: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: 'rgba(5, 8, 20, 0.92)',
    border: '1px solid rgba(0, 255, 255, 0.45)',
    color: 'var(--neon-cyan)',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.6)',
  },
  drawer: {
    width: '390px',
    maxWidth: 'calc(100vw - 24px)',
    height: '540px',
    maxHeight: 'calc(100vh - 48px)',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '18px',
    background: 'rgba(6, 9, 20, 0.93)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(0, 255, 255, 0.28)',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.75), 0 0 30px rgba(0, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 14px',
    background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.08), rgba(255, 42, 133, 0.08))',
    borderBottom: '1px solid rgba(0, 255, 255, 0.18)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  headerAvatarWrap: {
    width: '54px',
    height: '54px',
    borderRadius: '50%',
    border: '1.5px solid var(--neon-cyan)',
    background: 'radial-gradient(circle, rgba(16, 28, 56, 0.9), rgba(5, 6, 14, 0.95))',
    overflow: 'hidden',
    flexShrink: 0,
    boxShadow: '0 0 12px rgba(0, 255, 255, 0.25)',
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#fff',
    fontFamily: 'var(--font-mono)',
    fontWeight: 700,
    fontSize: '0.95rem',
    letterSpacing: '1px',
  },
  aiTag: {
    fontSize: '0.62rem',
    padding: '1px 6px',
    borderRadius: '4px',
    background: 'rgba(255, 42, 133, 0.2)',
    border: '1px solid rgba(255, 42, 133, 0.5)',
    color: 'var(--neon-pink)',
  },
  statusRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '3px',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  statusText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.64rem',
    color: 'var(--text-muted)',
    letterSpacing: '0.4px',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  iconBtn: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: 'var(--text-muted)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  msgRow: {
    display: 'flex',
    width: '100%',
  },
  bubble: {
    maxWidth: '85%',
    padding: '10px 13px',
    borderRadius: '14px',
    fontSize: '0.86rem',
    lineHeight: '1.5',
    wordBreak: 'break-word',
  },
  userBubble: {
    background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.18), rgba(56, 189, 248, 0.22))',
    border: '1px solid rgba(0, 255, 255, 0.35)',
    color: '#fff',
    borderBottomRightRadius: '4px',
  },
  botBubble: {
    background: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.09)',
    color: 'var(--text-main)',
    borderBottomLeftRadius: '4px',
  },
  typingDots: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.78rem',
    color: 'var(--neon-cyan)',
    animation: 'blink 1.2s infinite',
  },
  quickPrompts: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '6px',
  },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    textAlign: 'left',
    padding: '8px 11px',
    borderRadius: '10px',
    background: 'rgba(0, 255, 255, 0.05)',
    border: '1px solid rgba(0, 255, 255, 0.2)',
    color: 'var(--text-muted)',
    fontSize: '0.78rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  inputBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 12px',
    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
    background: 'rgba(3, 5, 12, 0.85)',
  },
  input: {
    flex: 1,
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(0, 255, 255, 0.2)',
    borderRadius: '10px',
    padding: '9px 12px',
    color: '#fff',
    fontSize: '0.85rem',
    outline: 'none',
  },
  sendBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    border: '1px solid var(--neon-cyan)',
    background: 'rgba(0, 255, 255, 0.14)',
    color: 'var(--neon-cyan)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  },
};

const anitaCSS = `
.anita-launcher:hover > div {
  transform: scale(1.04);
}
.anita-chip:hover {
  border-color: var(--neon-cyan) !important;
  color: #fff !important;
  background: rgba(0, 255, 255, 0.12) !important;
}
`;
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(anitaCSS));
  document.head.appendChild(style);
}
