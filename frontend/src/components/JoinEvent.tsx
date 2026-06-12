import React from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { Send, ThumbsUp, ThumbsDown, User, Shield, LogOut, Users, MessageSquare, Activity, ChevronRight } from 'lucide-react';
import api from '../lib/api';

const socket = io('http://localhost:5000');

const JoinEvent: React.FC = () => {
  const { code } = useParams({ from: '/join/$code' });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [participantName, setParticipantName] = React.useState('');
  const [isJoined, setIsJoined] = React.useState(false);
  const [questionContent, setQuestionContent] = React.useState('');
  const [isAnonymous, setIsAnonymous] = React.useState(false);
  const [attendeeCount, setAttendeeCount] = React.useState(0);

  const { data: event, isLoading, error: eventError } = useQuery({
    queryKey: ['event', code],
    queryFn: async () => {
      const res = await api.get(`/events/join/${code}`);
      return res.data;
    },
  });

  const { data: questions } = useQuery({
    queryKey: ['questions', event?._id],
    queryFn: async () => {
      const res = await api.get(`/qa/event/${event?._id}`);
      return res.data;
    },
    enabled: !!event?._id,
  });

  React.useEffect(() => {
    if (event?._id && isJoined) {
      socket.emit('joinEvent', { eventId: event._id, userName: isAnonymous ? 'Anonymous' : participantName });

      socket.on('newQuestion', (newQuestion) => {
        queryClient.setQueryData(['questions', event._id], (old: any) => [newQuestion, ...(old || [])]);
      });

      socket.on('questionVoted', ({ questionId, upvotes, downvotes }) => {
        queryClient.setQueryData(['questions', event._id], (old: any) =>
          old?.map((q: any) => (q._id === questionId ? { ...q, upvotes: Array(upvotes), downvotes: Array(downvotes) } : q))
        );
      });

      socket.on('attendeeUpdate', ({ count }) => {
        setAttendeeCount(count);
      });

      return () => {
        socket.off('newQuestion');
        socket.off('questionVoted');
        socket.off('attendeeUpdate');
      };
    }
  }, [event?._id, isJoined, queryClient, isAnonymous, participantName]);

  const askMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/qa/ask', data);
      return res.data;
    },
  });

  const voteMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/qa/vote', data);
      return res.data;
    },
  });

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (participantName.trim() || isAnonymous) {
      setIsJoined(true);
    }
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionContent.trim()) return;

    askMutation.mutate({
      eventId: event._id,
      content: questionContent,
      isAnonymous,
      userName: isAnonymous ? 'Anonymous' : participantName,
    }, {
      onSuccess: () => {
        setQuestionContent('');
      }
    });
  };

  const handleVote = (questionId: string, voteType: 'up' | 'down') => {
    voteMutation.mutate({
      questionId,
      voteType,
      participantId: socket.id,
    });
  };

  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center text-text-muted font-caption animate-pulse tracking-widest uppercase text-xs">Connecting to secure session...</div>;
  if (eventError) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-accent-danger gap-4">
      <Shield size={48} className="opacity-20" />
      <p className="font-heading font-bold">Event not found or session expired.</p>
      <button onClick={() => navigate({ to: '/' })} className="text-text-muted hover:text-text-primary underline text-sm">Return Home</button>
    </div>
  );

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 font-body">
        <div className="w-full max-w-md space-y-12">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-live/10 border border-accent-live/20 text-[10px] font-caption font-bold text-accent-live uppercase tracking-widest mb-4">
              <div className="w-1.5 h-1.5 bg-accent-live rounded-full animate-pulse" />
              Live Session
            </div>
            <h1 className="font-heading text-4xl font-bold tracking-tight text-text-primary leading-tight">{event.title}</h1>
            <p className="text-text-muted text-sm uppercase tracking-widest font-caption">
              Hosted by <span className="text-accent-teal font-bold">{event.host.firstName} {event.host.lastName}</span>
            </p>
          </div>

          <form onSubmit={handleJoin} className="bg-surface-deep p-10 rounded-xl border border-border shadow-2xl space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-caption font-bold text-text-muted uppercase tracking-[0.2em]">Identification</label>
              <input
                disabled={isAnonymous}
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                className="w-full bg-background border border-border rounded-sm px-4 py-4 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5 font-bold disabled:opacity-30"
                placeholder="Enter your name"
              />
            </div>

            <label className="flex items-center gap-4 cursor-pointer group p-4 rounded-lg border border-border/30 hover:border-accent-teal/30 transition-all">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="peer appearance-none w-5 h-5 border border-border rounded-sm checked:bg-accent-teal transition-all"
                />
                <Activity size={12} className="absolute text-background scale-0 peer-checked:scale-100 transition-transform" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-text-primary group-hover:text-accent-teal transition-colors">Participate anonymously</span>
                <span className="text-[10px] text-text-muted font-caption">Your identity will be hidden from everyone</span>
              </div>
            </label>

            <button
              type="submit"
              className="w-full bg-accent-teal text-background font-heading font-bold py-5 rounded-sm shadow-xl shadow-accent-teal/10 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
            >
              <span>Enter Session</span>
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-body text-text-primary flex flex-col items-center">
      {/* Live Header */}
      <header className="w-full h-[80px] px-8 flex items-center justify-between glass-effect sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-accent-live/10 border border-accent-live/20">
            <div className="w-2 h-2 bg-accent-live rounded-full animate-pulse" />
            <span className="text-[10px] font-caption font-bold text-accent-live uppercase tracking-widest">Live Now</span>
          </div>
          <h2 className="font-heading font-bold text-lg truncate max-w-[150px] md:max-w-[400px]">{event.title}</h2>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 text-text-muted bg-white/5 px-3 py-1.5 rounded-full border border-border/30">
            <Users size={16} className="text-accent-teal" />
            <span className="text-xs font-caption font-bold">{attendeeCount || '—'}</span>
          </div>
          <button 
            onClick={() => navigate({ to: '/' })}
            className="text-text-muted hover:text-accent-orange transition-colors flex items-center gap-2"
          >
            <span className="hidden md:inline text-[10px] font-caption font-bold uppercase tracking-widest">Leave</span>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="w-full max-w-2xl px-6 py-12 flex flex-col gap-12">
        {/* Ask Question Area */}
        <div className="bg-surface p-8 rounded-xl border border-border/50 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent-teal/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <form onSubmit={handleAsk} className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-caption font-bold text-text-muted uppercase tracking-[0.2em]">Ask the host</label>
              <div className="relative">
                <textarea
                  value={questionContent}
                  onChange={(e) => setQuestionContent(e.target.value)}
                  rows={3}
                  className="w-full bg-background border border-border rounded-sm p-5 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5 resize-none pr-14 text-lg font-medium leading-relaxed"
                  placeholder="What's on your mind?"
                />
                <button
                  type="submit"
                  className="absolute bottom-5 right-5 w-10 h-10 bg-accent-teal text-background rounded-sm flex items-center justify-center shadow-lg hover:brightness-110 active:scale-90 transition-all disabled:opacity-20"
                  disabled={!questionContent.trim() || askMutation.isPending}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
            
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-2.5 text-[10px] font-caption font-bold text-text-muted uppercase tracking-widest">
                <Shield size={14} className={isAnonymous ? 'text-accent-live' : 'text-text-muted'} />
                <span>Identity: <span className={isAnonymous ? 'text-accent-live' : 'text-text-primary'}>{isAnonymous ? 'Protected' : 'Visible'}</span></span>
              </div>
              <span className="text-[10px] font-caption text-text-muted/30 uppercase tracking-[0.3em]">FlashForm Interactive</span>
            </div>
          </form>
        </div>

        {/* Questions Feed */}
        <div className="space-y-8">
          <div className="flex justify-between items-end border-b border-border/30 pb-6">
            <div className="flex flex-col gap-1">
              <h3 className="font-heading text-2xl font-bold tracking-tight">Questions</h3>
              <p className="text-[10px] font-caption text-text-muted uppercase tracking-widest">Community Stream</p>
            </div>
            <div className="flex bg-surface-deep p-1 rounded-sm border border-border">
              <button className="px-4 py-1.5 text-[10px] font-caption font-bold uppercase tracking-widest bg-background text-accent-teal rounded-sm shadow-sm transition-all">Recent</button>
              <button className="px-4 py-1.5 text-[10px] font-caption font-bold uppercase tracking-widest text-text-muted hover:text-text-primary transition-all">Popular</button>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {!questions || questions.length === 0 ? (
              <div className="py-24 text-center flex flex-col items-center gap-6 text-text-muted">
                <div className="w-16 h-16 bg-white/[0.02] rounded-full flex items-center justify-center border border-border/30 animate-pulse">
                  <MessageSquare size={32} className="opacity-20" />
                </div>
                <p className="font-caption text-sm tracking-wide uppercase opacity-50">Waiting for the first question...</p>
              </div>
            ) : (
              questions.map((q: any) => (
                <div key={q._id} className="bg-surface p-7 rounded-xl border border-border/30 flex flex-col gap-6 hover:border-accent-teal/20 transition-all hover:shadow-lg group">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center border border-border group-hover:border-accent-teal/20 transition-colors">
                        <User size={18} className="text-text-muted group-hover:text-accent-teal transition-colors" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-text-primary tracking-tight">{q.userName}</span>
                        <span className="text-[10px] font-caption text-text-muted uppercase tracking-wider">{new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    {q.isAnswered ? (
                      <div className="px-3 py-1 rounded-full bg-accent-live/10 text-accent-live border border-accent-live/20 text-[10px] font-bold uppercase tracking-widest">
                        Resolved
                      </div>
                    ) : (
                      <div className="w-1.5 h-1.5 bg-accent-teal/30 rounded-full" />
                    )}
                  </div>
                  
                  <p className="text-lg leading-relaxed text-text-primary/90 font-medium">{q.content}</p>

                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      onClick={() => handleVote(q._id, 'up')}
                      className="flex items-center gap-2.5 px-4 py-2 bg-background border border-border rounded-sm text-text-muted hover:text-accent-live hover:border-accent-live/30 transition-all group/btn"
                    >
                      <ThumbsUp size={16} className="group-hover/btn:-translate-y-0.5 transition-transform" />
                      <span className="text-xs font-caption font-bold">{q.upvotes?.length || 0}</span>
                    </button>
                    <button 
                      onClick={() => handleVote(q._id, 'down')}
                      className="flex items-center gap-2.5 px-4 py-2 bg-background border border-border rounded-sm text-text-muted hover:text-accent-orange hover:border-accent-orange/30 transition-all group/btn"
                    >
                      <ThumbsDown size={16} className="group-hover/btn:translate-y-0.5 transition-transform" />
                      <span className="text-xs font-caption font-bold">{q.downvotes?.length || 0}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default JoinEvent;
