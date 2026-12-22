import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  FaBookOpen,
  FaCompressAlt,
  FaExpandAlt,
  FaExternalLinkAlt,
  FaHistory,
  FaPaperPlane,
  FaRedoAlt,
  FaScroll,
  FaTimes,
} from 'react-icons/fa';
import { api } from '../../api';
import { CartContext } from '../../context/context';
import { useChaim } from './ChaimContext';
import { chaimPoses, getChaimOutfit } from './chaimConfig';
import ChaimSprite from './ChaimSprite';
import ChaimProp from './ChaimProp';
import './chaim.css';

const MAX_INPUT_CHARS = 400;
const SLOW_LOADING_MS = 4000;

function getStarterQuestions(pageContext, isHe) {
  const name = pageContext?.name?.trim();
  if (pageContext?.type === 'person' && name) {
    return isHe
      ? [
          `ספר לי בקצרה על ${name}`,
          `מי היו הדמויות המרכזיות בתקופת ${name}?`,
          `אילו מקורות מזכירים את ${name}?`,
        ]
      : [
          `Tell me briefly about ${name}`,
          `Who were the key figures around ${name}?`,
          `Which classic sources mention ${name}?`,
        ];
  }

  if (pageContext?.type === 'category' && name) {
    return isHe
      ? [
          `מה מאפיין את ${name}?`,
          `מי הדמויות המרכזיות ב${name}?`,
          `איך ${name} משתלבים על ציר הזמן?`,
        ]
      : [
          `What characterizes ${name}?`,
          `Who are the key figures in ${name}?`,
          `How does ${name} fit on the timeline?`,
        ];
  }

  return isHe
    ? [
        'מה ההבדל בין שני האילנות באתר?',
        'מי היה רבי יהודה הנשיא?',
        'איך עברה השלשלת מהאמוראים לגאונים?',
      ]
    : [
        'What is the difference between the two charts?',
        'Who was Rabbi Yehuda HaNasi?',
        'How did the chain pass from Amoraim to Geonim?',
      ];
}

function getFriendlyErrorMessage(err, isHe) {
  const status = err?.status;
  const serverMsg = typeof err?.message === 'string' ? err.message.trim() : '';

  if (status === 429) {
    if (serverMsg && !serverMsg.startsWith('Server error')) return serverMsg;
    return isHe
      ? 'שאלת הרבה שאלות בזמן קצר — בוא ניקח הפסקה קטנה ונמשיך בעוד כשעה.'
      : 'You have asked several questions recently — let us take a short breather and try again later.';
  }

  if (status === 503) {
    if (serverMsg && !serverMsg.startsWith('Server error')) return serverMsg;
    return isHe
      ? 'השיחה עם חיים אינה זמינה כרגע. בינתיים אפשר לעיין בלומדות האילן.'
      : 'Chat with Chaim is currently unavailable. Meanwhile, feel free to explore the Study Guide.';
  }

  if (serverMsg && !serverMsg.startsWith('Server error') && !/failed to fetch|networkerror/i.test(serverMsg)) {
    return serverMsg;
  }

  return isHe
    ? 'לא הצלחתי להתחבר כרגע לשרת. נסו שוב בעוד רגע.'
    : 'I could not reach the server just now. Please try again in a moment.';
}

const ChaimChatModal = () => {
  const { lang } = useContext(CartContext);
  const {
    selectedOutfit,
    isChatOpen,
    isChatExpanded,
    isWardrobeOpen,
    chatPageContext,
    pendingChatPrompt,
    clearPendingChatPrompt,
    closeChat,
    openWardrobe,
    toggleChatExpand,
    setIsChatExpanded,
  } = useChaim();

  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const requestSeqRef = useRef(0);
  const selectedOutfitRef = useRef(selectedOutfit);

  useEffect(() => {
    selectedOutfitRef.current = selectedOutfit;
  }, [selectedOutfit]);

  const isHe = lang !== 'en';
  const dir = isHe ? 'rtl' : 'ltr';
  const langKey = isHe ? 'he' : 'en';
  const currentOutfit = getChaimOutfit(selectedOutfit);

  // Track viewport breakpoint for compact side widget vs mobile sheet behavior
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Lock body scroll only when expanded fullscreen or in mobile sheet mode
  useEffect(() => {
    if (!isChatOpen || isWardrobeOpen) return undefined;
    const shouldLockScroll = isChatExpanded || isMobile;
    if (!shouldLockScroll) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isChatOpen, isChatExpanded, isMobile, isWardrobeOpen]);

  // Escape key: minimize from fullscreen first on desktop, otherwise close chat
  useEffect(() => {
    if (!isChatOpen || isWardrobeOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      if (isChatExpanded && !isMobile) {
        setIsChatExpanded(false);
      } else {
        closeChat();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isChatOpen, isChatExpanded, isMobile, isWardrobeOpen, closeChat, setIsChatExpanded]);

  // Focus input smoothly when opening chat
  useEffect(() => {
    if (!isChatOpen || isWardrobeOpen) return undefined;
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(id);
  }, [isChatOpen, isChatExpanded, isWardrobeOpen]);

  // Slow cold-start helper message after 4 seconds
  useEffect(() => {
    if (!isLoading) {
      setIsSlowLoad(false);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setIsSlowLoad(true);
    }, SLOW_LOADING_MS);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  // Scroll to bottom when new messages arrive or loading state updates
  useEffect(() => {
    if (!isChatOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, isSlowLoad, isChatOpen, isChatExpanded]);

  const starterQuestions = useMemo(
    () => getStarterQuestions(chatPageContext, isHe),
    [chatPageContext, isHe]
  );

  // Derive Chaim's live pose strictly from actual chaimPoses keys
  const activePose = useMemo(() => {
    if (isLoading) return 'thinking';
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    if (!lastAssistant) return 'wave';
    if (lastAssistant.isError || lastAssistant.grounded === false) return 'thinking';
    return chaimPoses[lastAssistant.pose] ? lastAssistant.pose : 'didYouKnow';
  }, [isLoading, messages]);

  const activeProp = useMemo(() => {
    if (isLoading) return 'question';
    if (activePose === 'didYouKnow') return 'lightbulb';
    return null;
  }, [isLoading, activePose]);

  const sendChatRequest = useCallback(
    async ({ trimmed, historyPayload, effectivePageContext }) => {
      setIsLoading(true);
      const seq = ++requestSeqRef.current;

      try {
        const data = await api('/chaim-chat', {
          method: 'POST',
          body: {
            message: trimmed,
            lang: langKey,
            outfit: selectedOutfitRef.current,
            pageContext: effectivePageContext,
            history: historyPayload,
          },
        });

        if (requestSeqRef.current !== seq) return;

        const pose = chaimPoses[data?.pose] ? data.pose : 'didYouKnow';
        const assistantMsg = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          text: String(data?.answer || '').trim(),
          pose: data?.grounded === false ? 'thinking' : pose,
          sources: Array.isArray(data?.sources) ? data.sources : [],
          grounded: data?.grounded !== false,
          isError: false,
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        if (requestSeqRef.current !== seq) return;
        const canRetry = !err?.status || err.status >= 500;
        const errorMsg = {
          id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          text: getFriendlyErrorMessage(err, isHe),
          pose: 'thinking',
          sources: [],
          grounded: false,
          isError: true,
          retryPayload: canRetry
            ? {
                trimmed,
                historyPayload,
                effectivePageContext,
              }
            : null,
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        if (requestSeqRef.current === seq) {
          setIsLoading(false);
        }
      }
    },
    [langKey, isHe]
  );

  const handleSend = useCallback(
    async (overrideText, options = {}) => {
      const text = String(overrideText !== undefined ? overrideText : input).trim();
      if (!text || isLoading) return;

      const trimmed = text.slice(0, MAX_INPUT_CHARS);
      const userMsg = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: trimmed,
      };

      const resetThread = Boolean(options.resetThread);
      const effectivePageContext = options.pageContextOverride || chatPageContext;

      // Keep only the last 4 non-error turns from before this message
      const historyPayload = resetThread
        ? []
        : messages
            .filter((m) => !m.isError)
            .slice(-4)
            .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => (resetThread ? [userMsg] : [...prev, userMsg]));
      if (overrideText === undefined) setInput('');

      await sendChatRequest({ trimmed, historyPayload, effectivePageContext });
    },
    [input, isLoading, messages, chatPageContext, sendChatRequest]
  );

  const handleRetry = useCallback(
    async (errorMsgId, retryPayload) => {
      if (!retryPayload?.trimmed || isLoading) return;
      // Remove only the failed error bubble — keep the original user bubble intact
      setMessages((prev) => prev.filter((m) => m.id !== errorMsgId));
      await sendChatRequest(retryPayload);
    },
    [isLoading, sendChatRequest]
  );

  // Auto-send tailored initial prompt when opened from Daily Fact CTA
  useEffect(() => {
    if (!isChatOpen || !pendingChatPrompt?.text) return;
    const { text, pageContextOverride } = pendingChatPrompt;
    clearPendingChatPrompt();
    handleSend(text, { pageContextOverride, resetThread: true });
  }, [isChatOpen, pendingChatPrompt, clearPendingChatPrompt, handleSend]);

  const handleResetChat = () => {
    requestSeqRef.current += 1;
    setIsLoading(false);
    setIsSlowLoad(false);
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    handleSend();
  };

  const handleTextareaKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleNavigateSource = (url) => {
    if (!url) return;
    if (isMobile) {
      closeChat();
    } else if (isChatExpanded) {
      setIsChatExpanded(false);
    }
    navigate(url);
  };

  const handleSwitchEra = () => {
    openWardrobe({ firstTime: false, fromChat: true });
  };

  if (!isChatOpen || isWardrobeOpen) return null;

  const showBackdrop = isChatExpanded || isMobile;
  const welcomeText = chatPageContext?.name
    ? isHe
      ? `שלום! אני חיים. אפשר לשאול אותי על ${chatPageContext.name}, על האילנות או על מקורות מהיסטוריית עם ישראל.`
      : `Hello! I'm Chaim. Feel free to ask about ${chatPageContext.name}, our family-tree charts, or classic Torah and Jewish history sources.`
    : isHe
      ? 'שלום! אני חיים. אפשר לשאול אותי על האילנות שלנו, על דמויות בלומדות האילן ועל תורה והיסטוריה יהודית.'
      : "Hello! I'm Chaim. Ask me about our charts, figures in the Study Guide, or classic Torah and Jewish history sources.";

  const expandLabel = isChatExpanded
    ? isHe
      ? 'הקטן'
      : 'Minimize'
    : isHe
      ? 'הגדל למסך מלא'
      : 'Expand';

  const loadingText = isSlowLoad
    ? isHe
      ? 'בודק באילנות ובספריא'
      : 'Checking the charts and Sefaria'
    : isHe
      ? 'חיים חושב'
      : 'Chaim is thinking';

  const chatCard = (
    <div
      className={[
        'chaim-chat-shell',
        isChatExpanded ? 'is-expanded' : 'is-compact',
        isMobile ? 'is-mobile' : 'is-desktop',
      ].join(' ')}
      role="dialog"
      aria-modal={showBackdrop ? 'true' : 'false'}
      aria-labelledby="chaim-chat-title"
      dir={dir}
    >
      {/* Compact desktop mode: Chaim standing visibly above the chat widget */}
      {!isChatExpanded && !isMobile && (
        <div className="chaim-chat-peeker" aria-hidden="true">
          <div className="chaim-chat-peeker-figure">
            {activeProp && (
              <span
                className={`chaim-chat-floating-prop is-${activeProp}`}
              >
                <ChaimProp prop={activeProp} size="100%" decorative />
              </span>
            )}
            <ChaimSprite
              outfit={selectedOutfit}
              pose={activePose}
              size={112}
              flip={isHe}
              decorative
              className="chaim-chat-peeker-sprite"
            />
          </div>
        </div>
      )}

      <div className="chaim-chat-frame">
        {/* Expanded desktop mode: Large Chaim stage column right beside the conversation */}
        {isChatExpanded && !isMobile && (
          <aside className="chaim-chat-stage">
            <div className="chaim-chat-stage-figure" aria-hidden="true">
              {activeProp && (
                <span className={`chaim-chat-stage-prop is-${activeProp}`}>
                  <ChaimProp prop={activeProp} size="100%" decorative />
                </span>
              )}
              <ChaimSprite
                outfit={selectedOutfit}
                pose={activePose}
                size={256}
                flip={isHe}
                decorative
                className="chaim-chat-stage-sprite"
              />
            </div>
            <div className="chaim-chat-stage-meta">
              <span className="chaim-chat-stage-outfit">
                {currentOutfit.name[langKey]}
              </span>
              <span className="chaim-chat-stage-pose">
                {chaimPoses[activePose]?.label?.[langKey]}
              </span>
              <button
                type="button"
                className="chaim-chat-stage-era-btn"
                onClick={handleSwitchEra}
                aria-label={isHe ? 'החלף תקופה' : 'Switch Era'}
              >
                <FaHistory aria-hidden="true" />
                <span>{isHe ? 'החלף תקופה' : 'Switch Era'}</span>
              </button>
            </div>
          </aside>
        )}

        {/* Main Chat Column */}
        <div className="chaim-chat-main">
          <header className="chaim-chat-header">
            <div className="chaim-chat-header-info">
              {/* Mobile compact pose-reactive avatar inside header */}
              {isMobile && (
                <div className="chaim-chat-mobile-avatar" aria-hidden="true">
                  {activeProp && (
                    <span className={`chaim-chat-mobile-prop is-${activeProp}`}>
                      <ChaimProp prop={activeProp} size="100%" decorative />
                    </span>
                  )}
                  {activePose === 'wave' ? (
                    <img
                      src={currentOutfit.thumbPath}
                      alt=""
                      width="58"
                      height="58"
                      decoding="async"
                      draggable="false"
                      className={isHe ? 'chaim-thumb-img chaim-sprite--flipped' : 'chaim-thumb-img'}
                    />
                  ) : (
                    <ChaimSprite
                      outfit={selectedOutfit}
                      pose={activePose}
                      size={58}
                      flip={isHe}
                      decorative
                    />
                  )}
                </div>
              )}

              <div className="chaim-chat-header-titles">
                <div className="chaim-chat-title-row">
                  <h2 id="chaim-chat-title" className="chaim-chat-title">
                    {isHe ? 'שיחה עם חיים' : 'Chat with Chaim'}
                  </h2>
                  <button
                    type="button"
                    className="chaim-chat-outfit-badge"
                    onClick={handleSwitchEra}
                    title={isHe ? 'החלף תקופה' : 'Switch Era'}
                    aria-label={
                      isHe
                        ? `תקופה נוכחית: ${currentOutfit.name.he} — לחצו להחלפת תקופה`
                        : `Current era: ${currentOutfit.name.en} — click to switch era`
                    }
                  >
                    <FaHistory aria-hidden="true" className="chaim-chat-outfit-icon" />
                    <span>{currentOutfit.name[langKey]}</span>
                  </button>
                </div>
                {chatPageContext?.name && (
                  <p className="chaim-chat-context-pill">
                    {isHe ? `על הדף: ${chatPageContext.name}` : `Viewing: ${chatPageContext.name}`}
                  </p>
                )}
              </div>
            </div>

            <div className="chaim-chat-header-actions">
              {messages.length > 0 && (
                <button
                  type="button"
                  className="chaim-chat-icon-btn"
                  onClick={handleResetChat}
                  aria-label={isHe ? 'שיחה חדשה' : 'New conversation'}
                  title={isHe ? 'שיחה חדשה' : 'New conversation'}
                >
                  <FaRedoAlt aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                className="chaim-chat-icon-btn"
                onClick={toggleChatExpand}
                aria-label={expandLabel}
                title={expandLabel}
              >
                {isChatExpanded ? (
                  <FaCompressAlt aria-hidden="true" />
                ) : (
                  <FaExpandAlt aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                className="chaim-chat-icon-btn chaim-chat-close-btn"
                onClick={closeChat}
                aria-label={isHe ? 'סגור' : 'Close'}
                title={isHe ? 'סגור' : 'Close'}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="chaim-chat-messages" role="log" aria-live="polite">
            {/* Initial welcome bubble + 3 tailored starter chips */}
            <div className="chaim-chat-bubble-row is-assistant">
              <div className="chaim-chat-bubble is-assistant is-welcome">
                <p className="chaim-chat-text">{welcomeText}</p>
              </div>
            </div>

            {messages.length === 0 && (
              <div className="chaim-chat-starters" role="group" aria-label={isHe ? 'שאלות לדוגמה' : 'Suggested questions'}>
                {starterQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="chaim-chat-starter-chip"
                    onClick={() => handleSend(q)}
                    disabled={isLoading}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chaim-chat-bubble-row is-${msg.role}`}
              >
                <div
                  className={[
                    'chaim-chat-bubble',
                    `is-${msg.role}`,
                    msg.isError ? 'is-error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <p className="chaim-chat-text">{msg.text}</p>

                  {msg.isError && msg.retryPayload && (
                    <div className="chaim-chat-retry-wrap">
                      <button
                        type="button"
                        className="chaim-chat-retry-btn"
                        onClick={() => handleRetry(msg.id, msg.retryPayload)}
                        disabled={isLoading}
                      >
                        <FaRedoAlt aria-hidden="true" className="chaim-chat-retry-icon" />
                        <span>{isHe ? 'נסה שוב' : 'Try again'}</span>
                      </button>
                    </div>
                  )}

                  {msg.role === 'assistant' && Array.isArray(msg.sources) && msg.sources.length > 0 && (
                    <div className="chaim-chat-sources" aria-label={isHe ? 'מקורות' : 'Sources'}>
                      {msg.sources.map((src) =>
                        src.type === 'sefaria' ? (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="chaim-chat-source-chip is-sefaria"
                            title={src.excerpt || src.label}
                          >
                            <FaScroll aria-hidden="true" className="chaim-chat-source-icon" />
                            <span>{src.label}</span>
                            <FaExternalLinkAlt aria-hidden="true" className="chaim-chat-source-ext" />
                          </a>
                        ) : (
                          <button
                            key={src.url}
                            type="button"
                            className="chaim-chat-source-chip is-internal"
                            onClick={() => handleNavigateSource(src.url)}
                            title={src.excerpt || src.label}
                          >
                            <FaBookOpen aria-hidden="true" className="chaim-chat-source-icon" />
                            <span>{src.label}</span>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="chaim-chat-bubble-row is-assistant">
                <div className="chaim-chat-bubble is-assistant is-loading">
                  <span className="chaim-chat-loading-label">{loadingText}</span>
                  <span className="chaim-chat-typing-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className="chaim-chat-composer" onSubmit={handleFormSubmit}>
            <div className="chaim-chat-input-row">
              <textarea
                ref={inputRef}
                rows={1}
                maxLength={MAX_INPUT_CHARS}
                className="chaim-chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder={
                  isHe
                    ? 'שאלו את חיים על דמות, תקופה או מקור...'
                    : 'Ask Chaim about a figure, era, or source...'
                }
                aria-label={isHe ? 'כתבו שאלה לחיים' : 'Write a question for Chaim'}
                disabled={isLoading}
              />
              <button
                type="submit"
                className="chaim-chat-send-btn"
                disabled={isLoading || !input.trim()}
                aria-label={isHe ? 'שלח' : 'Send'}
                title={isHe ? 'שלח' : 'Send'}
              >
                <FaPaperPlane aria-hidden="true" />
              </button>
            </div>
            <p className="chaim-chat-footer-note">
              {isHe
                ? 'חיים מסתמך על האילנות, לומדות האילן ומקורות תורניים מספריא'
                : 'Chaim relies on our Charts, Study Guide, and classic Torah sources from Sefaria'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );

  const portalContent = showBackdrop ? (
    <div
      className={`chaim-chat-backdrop${isMobile ? ' is-mobile' : ''}`}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          if (isChatExpanded && !isMobile) {
            setIsChatExpanded(false);
          } else {
            closeChat();
          }
        }
      }}
    >
      {chatCard}
    </div>
  ) : (
    chatCard
  );

  return createPortal(portalContent, document.body);
};

export default ChaimChatModal;
