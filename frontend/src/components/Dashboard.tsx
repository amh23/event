import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LayoutDashboard, Calendar, BarChart3, Settings, Plus, Users, MessageSquare, Activity, LogOut, ExternalLink, QrCode, Search } from 'lucide-react';
import api from '../lib/api';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await api.get('/events/my');
      return res.data;
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      const res = await api.post('/events', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [newEvent, setNewEvent] = React.useState({ title: '', description: '' });

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    createEventMutation.mutate(newEvent, {
      onSuccess: () => {
        setIsModalOpen(false);
        setNewEvent({ title: '', description: '' });
      },
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate({ to: '/login' });
  };

  return (
    <div className="flex h-screen bg-background font-body text-text-primary">
      {/* Sidebar */}
      <aside className="w-[280px] bg-surface-deep border-r border-border p-8 flex flex-col gap-12">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 bg-accent-teal rounded-lg flex items-center justify-center font-bold text-background shadow-lg shadow-accent-teal/20">FF</div>
          <h1 className="font-heading text-xl font-bold tracking-tight">FlashForm</h1>
        </div>

        <nav className="flex-1 flex flex-col gap-1.5">
          <p className="px-4 text-[10px] font-caption font-bold text-text-muted tracking-[0.2em] uppercase mb-4">Main Menu</p>
          {[
            { label: 'Overview', icon: <LayoutDashboard size={18} />, active: true },
            { label: 'My Events', icon: <Calendar size={18} /> },
            { label: 'Analytics', icon: <BarChart3 size={18} /> },
            { label: 'Settings', icon: <Settings size={18} /> },
          ].map((item) => (
            <button
              key={item.label}
              className={`flex items-center gap-3 px-4 py-3 rounded-sm transition-all group ${
                item.active 
                  ? 'bg-accent-teal/10 text-accent-teal font-bold border-l-2 border-accent-teal' 
                  : 'text-text-muted hover:bg-black/5 hover:text-text-primary'
              }`}
            >
              <span className={item.active ? 'text-accent-teal' : 'text-text-muted group-hover:text-text-primary transition-colors'}>
                {item.icon}
              </span>
              <span className="text-sm font-caption">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-border/30">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-text-muted hover:text-accent-orange transition-all group"
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-caption font-bold">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-[80px] px-12 flex items-center justify-between border-b border-border/30 bg-background/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-8">
            <h2 className="font-heading text-2xl font-bold tracking-tight">Dashboard</h2>
            <div className="hidden md:flex items-center bg-surface-deep border border-border px-4 py-2 rounded-sm gap-3 w-80">
              <Search size={16} className="text-text-muted" />
              <input className="bg-transparent border-none outline-none text-sm w-full" placeholder="Search events..." />
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-black/5 rounded-full flex items-center justify-center border border-border text-xs font-bold text-accent-teal">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-text-primary">{user.firstName} {user.lastName}</span>
                <span className="text-[10px] font-caption text-text-muted uppercase">Administrator</span>
              </div>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-accent-orange text-text-primary font-heading font-bold px-6 py-2.5 rounded-sm flex items-center gap-2 shadow-lg shadow-accent-orange/20 hover:brightness-110 transition-all"
            >
              <Plus size={18} />
              <span>Create Event</span>
            </button>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-auto p-12 space-y-12">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-8">
            {[
              { label: 'Total Attendees', value: '1,284', change: '+12%', icon: <Users className="text-accent-teal" /> },
              { label: 'Participation', value: '84%', change: '+5%', icon: <Activity className="text-accent-live" /> },
              { label: 'Active Questions', value: '42', change: '+8', icon: <MessageSquare className="text-accent-orange" /> },
            ].map((stat) => (
              <div key={stat.label} className="bg-surface p-8 rounded-xl border border-border/50 flex flex-col gap-8 shadow-sm hover:border-accent-teal/30 transition-colors group">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-background rounded-lg border border-border group-hover:border-accent-teal/20 transition-colors">
                    {stat.icon}
                  </div>
                  <span className="text-[10px] font-caption font-bold text-accent-live bg-accent-live/10 px-2 py-1 rounded-sm border border-accent-live/20">{stat.change}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-caption text-text-muted uppercase tracking-widest">{stat.label}</span>
                  <span className="text-4xl font-heading font-bold tracking-tight">{stat.value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Events List */}
          <div className="bg-surface rounded-xl border border-border/50 overflow-hidden shadow-sm">
            <div className="p-8 border-b border-border/30 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <h3 className="font-heading text-xl font-bold">Recent Events</h3>
                <div className="px-3 py-1 rounded-full bg-accent-teal/10 border border-accent-teal/20 text-[10px] font-caption font-bold text-accent-teal uppercase tracking-widest">
                  Live Updates
                </div>
              </div>
              <button className="text-xs text-accent-teal font-caption font-bold uppercase tracking-widest hover:text-text-primary transition-colors flex items-center gap-2">
                Manage all events <ExternalLink size={14} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-deep/50 border-b border-border/30">
                  <tr>
                    <th className="px-8 py-5 font-caption text-[10px] text-text-muted uppercase tracking-[0.2em]">Event Title</th>
                    <th className="px-8 py-5 font-caption text-[10px] text-text-muted uppercase tracking-[0.2em]">Join Code</th>
                    <th className="px-8 py-5 font-caption text-[10px] text-text-muted uppercase tracking-[0.2em]">Status</th>
                    <th className="px-8 py-5 font-caption text-[10px] text-text-muted uppercase tracking-[0.2em]">Created</th>
                    <th className="px-8 py-5 font-caption text-[10px] text-text-muted uppercase tracking-[0.2em] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {isLoading ? (
                    <tr><td colSpan={5} className="px-8 py-20 text-center text-text-muted font-caption italic tracking-wide">Retrieving your events...</td></tr>
                  ) : events?.length === 0 ? (
                    <tr><td colSpan={5} className="px-8 py-20 text-center text-text-muted flex flex-col items-center gap-4">
                      <Calendar size={48} className="opacity-10" />
                      <p className="max-w-[280px]">No events found. Start your first interactive session to see metrics here.</p>
                    </td></tr>
                  ) : (
                    events?.map((event: any) => (
                      <tr key={event._id} className="hover:bg-black/[0.02] transition-colors group">
                        <td className="px-8 py-6">
                          <span className="font-bold text-text-primary block group-hover:text-accent-teal transition-colors">{event.title}</span>
                          <span className="text-[10px] text-text-muted font-caption uppercase tracking-wider truncate max-w-[200px] block mt-1">{event.description || 'No description'}</span>
                        </td>
                        <td className="px-8 py-6">
                          <code className="bg-background px-3 py-1.5 rounded-sm border border-border text-accent-teal font-bold text-sm tracking-widest">{event.joinCode}</code>
                        </td>
                        <td className="px-8 py-6">
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-accent-live/10 text-accent-live border border-accent-live/20">
                            <div className="w-1.5 h-1.5 bg-accent-live rounded-full animate-pulse" />
                            Active
                          </span>
                        </td>
                        <td className="px-8 py-6 text-sm text-text-muted font-caption">
                          {new Date(event.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-2 text-text-muted hover:text-accent-teal transition-colors" title="View QR">
                              <QrCode size={18} />
                            </button>
                            <button className="bg-background hover:bg-surface-deep border border-border text-text-primary text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-sm transition-all">
                              Manage
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Create Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="w-full max-w-lg bg-surface-deep p-10 rounded-xl border border-border shadow-2xl animate-in fade-in zoom-in duration-300">
            <h3 className="font-heading text-2xl font-bold mb-2">Create New Event</h3>
            <p className="text-text-muted text-sm mb-10">Configure your event and invite participants with a secure join code.</p>
            
            <form onSubmit={handleCreateEvent} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-caption font-bold text-text-muted uppercase tracking-widest">Event Title</label>
                <input
                  required
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full bg-background border border-border rounded-sm px-4 py-4 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5 font-bold"
                  placeholder="E.g. Engineering Sync Q&A"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-caption font-bold text-text-muted uppercase tracking-widest">Description</label>
                <textarea
                  rows={4}
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  className="w-full bg-background border border-border rounded-sm px-4 py-4 text-text-primary focus:border-accent-teal outline-none transition-all focus:ring-4 focus:ring-accent-teal/5 resize-none text-sm"
                  placeholder="Define the scope and rules of this session..."
                />
              </div>
              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 border border-border text-text-primary font-caption font-bold text-[10px] uppercase tracking-[0.2em] py-4 rounded-sm hover:bg-black/5 transition-colors"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={createEventMutation.isPending}
                  className="flex-1 bg-accent-orange text-text-primary font-heading font-bold py-4 rounded-sm shadow-xl hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                >
                  {createEventMutation.isPending ? 'Processing...' : (
                    <>
                      <span>Launch Event</span>
                      <Activity size={18} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
