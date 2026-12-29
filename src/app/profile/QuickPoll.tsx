'use client';
import { useState, useSyncExternalStore } from 'react';
import { ArrowRight, Check, ChartNoAxesColumn, ChevronDown, Download, Pencil, X } from 'lucide-react';
import type { Audience } from '@/src/utils/countryNavigation';
import { questions, readPolls, allPolls, type Responses } from './polls';
import './quick-poll.css';

const key = 'worldlane.profile-polls.v1';
function snapshot() {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}
function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh);
  window.addEventListener('wl-polls', refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener('wl-polls', refresh);
  };
}
export function usePolls() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '');
  return readPolls(raw);
}
function exportAnswers(data: Responses) {
  const rows = allPolls
    .filter((p) => data.answers[p.id])
    .map((p) => ({ id: p.id, question: p.question, answer: data.answers[p.id] }));
  const link = document.createElement('a');
  link.download = 'worldlane-poll-answers.json';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export default function QuickPoll({ mode, data }: { mode: Audience; data: Responses }) {
  const [selected, setSelected] = useState('');
  const [skipped, skip] = useState<string[]>([]);
  const [review, setReview] = useState(false);
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(false);
  const list = questions(mode);
  const answered = list.filter((p) => data.answers[p.id]);
  const current =
    list.find((p) => p.id === selected) || list.find((p) => !data.answers[p.id] && !skipped.includes(p.id));
  const count = answered.length;
  const done = count === list.length;
  const answer = current && data.answers[current.id];
  function save(next: Responses) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event('wl-polls'));
      setMessage('');
      setConfirm(false);
      return true;
    } catch {
      setMessage('Browser storage unavailable. Your changes were not saved.');
      return false;
    }
  }
  function remove(id: string) {
    const answers = { ...data.answers };
    delete answers[id];
    if (save({ ...data, answers })) {
      setSelected('');
      skip([]);
      setMessage('Answer removed.');
    }
  }
  function navigate(id = '') {
    setSelected(id);
    setReview(false);
    setConfirm(false);
    setMessage('');
  }
  return (
    <section className={'qp' + (data.hidden ? ' qp-hidden' : '')} aria-label="Quick polls">
      <div className="qp-top">
        <span className="wp-eyebrow">
          <ChartNoAxesColumn size={17} />
          Quick polls
        </span>
        {!data.hidden && (
          <>
            <span className="qp-track" aria-hidden="true">
              {list.map((p) => (
                <i className={data.answers[p.id] ? 'filled' : ''} key={p.id} />
              ))}
            </span>
            <small>
              {count} of {list.length}
            </small>
          </>
        )}
        <button
          className="qp-toggle"
          aria-label={data.hidden ? 'Show polls' : 'Hide polls'}
          title={data.hidden ? 'Show polls' : 'Hide polls'}
          onClick={() => {
            if (save({ ...data, hidden: !data.hidden })) {
              navigate();
              skip([]);
            }
          }}
        >
          {data.hidden ? (
            <>
              Show polls <ChevronDown size={15} />
            </>
          ) : (
            <X size={17} />
          )}
        </button>
      </div>
      {!data.hidden && (
        <>
          {review ? (
            <div>
              <h3>My answers</h3>
              {answered.map((p) => (
                <div key={p.id} className="qp-review">
                  <div>
                    <small>{p.question}</small>
                    <strong>{data.answers[p.id]}</strong>
                  </div>
                  <button aria-label={'Edit answer to ' + p.question} onClick={() => navigate(p.id)}>
                    <Pencil size={16} />
                  </button>
                  <button aria-label={'Remove answer to ' + p.question} onClick={() => remove(p.id)}>
                    <X size={17} />
                  </button>
                </div>
              ))}
              {!count && <p>No answers for this audience.</p>}
              <div className="qp-actions">
                <button onClick={() => navigate()}>Back to polls</button>
                {Object.keys(data.answers).length > 0 && (
                  <>
                    <button onClick={() => exportAnswers(data)}>
                      <Download size={15} />
                      Export all answers
                    </button>
                    {confirm ? (
                      <>
                        <button
                          onClick={() => {
                            if (save({ ...data, answers: {} })) {
                              skip([]);
                              navigate();
                              setMessage('All poll answers deleted.');
                            }
                          }}
                        >
                          Confirm deletion for all modes
                        </button>
                        <button onClick={() => setConfirm(false)}>Cancel</button>
                      </>
                    ) : (
                      <button onClick={() => setConfirm(true)}>Delete all answers</button>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : current ? (
            <div>
              <h3 aria-live="polite">{current.question}</h3>
              <div className="qp-options">
                {Object.keys(current.options).map((option) => (
                  <button
                    key={option}
                    aria-pressed={answer === option}
                    onClick={() => {
                      if (save({ ...data, answers: { ...data.answers, [current.id]: option } })) {
                        setSelected(current.id);
                        setMessage('Saved. Your suggestions below reflect your answers.');
                      }
                    }}
                  >
                    <span>{answer === option && <Check size={14} />}</span>
                    {option}
                  </button>
                ))}
              </div>
              <div className="qp-actions">
                {answer ? (
                  <button
                    className="qp-next"
                    onClick={() => {
                      navigate();
                      skip([]);
                      if (done) setReview(true);
                    }}
                  >
                    {done ? 'Review answers' : 'Next question'}
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      skip([...skipped, current.id]);
                      navigate();
                    }}
                  >
                    Skip for now
                  </button>
                )}
                {(!done || !answer) && !!Object.keys(data.answers).length && (
                  <button
                    onClick={() => {
                      setReview(true);
                      setMessage('');
                    }}
                  >
                    My answers
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div>
              <h3>{done ? 'You’re all caught up.' : 'That’s it for now.'}</h3>
              <div className="qp-actions">
                {!done && (
                  <button
                    onClick={() => {
                      skip([]);
                      navigate();
                    }}
                  >
                    Revisit skipped questions
                  </button>
                )}
                {Object.keys(data.answers).length > 0 && (
                  <button onClick={() => setReview(true)}>My answers</button>
                )}
              </div>
            </div>
          )}
          <p>
            Optional · Answers personalize For you and stay in this browser. They don’t affect eligibility.
          </p>
        </>
      )}
      <div role="status">{message}</div>
    </section>
  );
}
