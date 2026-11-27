'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { contact, contactQuestions } from '../data/site-content';

const LETTERS = 'ABCDEF';

function Arrow() {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

export default function ContactQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [name, setName] = useState('');
  const reduced = useReducedMotion();

  const totalSteps = contactQuestions.length + 1;
  const current = contactQuestions[step];

  const handleSelectOption = (option) => {
    setAnswers(prev => ({ ...prev, [current.key]: option.replace(/\.$/, '') }));
    setStep(prev => prev + 1);
  };

  const handleFinishName = () => {
    setName(prev => prev.trim());
    setStep(totalSteps);
  };

  const handleReset = () => {
    setStep(0);
    setAnswers({});
    setName('');
  };

  const buildWhatsappUrl = () => {
    const trimmed = name.trim();
    const lines = contactQuestions.map(q => `${q.key}: ${answers[q.key] ?? ''}`);
    const message = `Olá, Dr. Rudy! ${trimmed ? `Meu nome é ${trimmed} e ` : ''}vim pelo site.\n${lines.join('\n')}\nGostaria de verificar a disponibilidade de horários para uma avaliação.`;
    return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="contact-quiz" aria-live="polite">
      <div className="quiz-progress" aria-hidden="true">
        {Array.from({ length: totalSteps }, (_, index) => (
          <span key={index} className={index <= step ? 'is-active' : ''} />
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: reduced ? 0 : 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduced ? 0 : -14 }}
          transition={{ duration: reduced ? 0 : 0.22, ease: 'easeOut' }}
        >
          {step < contactQuestions.length && (
            <>
              <div className="quiz-header">
                <span className="quiz-step">PERGUNTA {step + 1} DE {totalSteps}</span>
                <span className="quiz-badge">Não substitui avaliação</span>
              </div>
              <h3 className="quiz-title">{current.question}</h3>
              <div className="quiz-options" role="group" aria-label={current.question}>
                {current.options.map((option, index) => (
                  <button
                    key={option}
                    type="button"
                    className="quiz-option"
                    onClick={() => handleSelectOption(option)}
                  >
                    <span className="quiz-letter" aria-hidden="true">{LETTERS[index]}</span>
                    <span>{option}</span>
                  </button>
                ))}
              </div>
              {step > 0 && (
                <div className="quiz-nav">
                  <button type="button" className="quiz-back" onClick={() => setStep(step - 1)}>
                    ← Voltar
                  </button>
                </div>
              )}
            </>
          )}

          {step === contactQuestions.length && (
            <>
              <div className="quiz-header">
                <span className="quiz-step">PERGUNTA {totalSteps} DE {totalSteps}</span>
              </div>
              <h3 className="quiz-title">Como podemos chamar você?</h3>
              <label className="quiz-label" htmlFor="quiz-first-name">Primeiro nome</label>
              <input
                id="quiz-first-name"
                className="quiz-input"
                type="text"
                maxLength={40}
                autoComplete="given-name"
                placeholder="Seu primeiro nome (opcional)"
                value={name}
                onChange={event => setName(event.target.value)}
                onKeyDown={event => { if (event.key === 'Enter') handleFinishName(); }}
              />
              <div className="quiz-nav">
                <button type="button" className="quiz-back" onClick={() => setStep(step - 1)}>
                  ← Voltar
                </button>
                <button type="button" className="primary-button quiz-submit" onClick={handleFinishName}>
                  Concluir <span><Arrow /></span>
                </button>
              </div>
            </>
          )}

          {step >= totalSteps && (
            <div className="quiz-finish">
              <h3 className="quiz-title">Obrigado pelas informações!</h3>
              <p className="quiz-finish-text">
                O próximo passo é enviar essas respostas pelo WhatsApp para verificar horários disponíveis para sua avaliação.
              </p>
              <a
                className="primary-button quiz-whatsapp-cta"
                href={buildWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Continuar pelo WhatsApp <span><Arrow /></span>
              </a>
              <div className="quiz-nav">
                <button type="button" className="quiz-back" onClick={handleReset}>
                  ← Refazer as respostas
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <p className="quiz-lgpd">
        As respostas servem apenas para montar a mensagem do WhatsApp; nada fica gravado neste site.{' '}
        <Link href="/privacidade">Política de privacidade</Link>.
      </p>
    </div>
  );
}
