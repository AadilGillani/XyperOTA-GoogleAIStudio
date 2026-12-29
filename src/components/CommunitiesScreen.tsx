import { useMemo, useState } from 'react';
import {
  ArrowBigDown,
  ArrowBigUp,
  MessageSquare,
  Plus,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_COMMUNITIES } from '../data/staticData';
import { isSupabaseConfigured, supabaseConfigIssue } from '../lib/supabaseConfig';
import type { CommunityPost } from '../types/xyper';
import {
  Card,
  GroupDivider,
  Modal,
  OutlineButton,
  PrimaryButton,
  ScreenTitle,
  SearchInput,
  SectionHeader,
  SegmentedToggle,
  StatusTag,
  WarningBanner,
} from './ui/Primitives';

export function CommunitiesScreen() {
  const {
    device,
    joinedCommunities,
    toggleJoinCommunity,
    communityPosts,
    addCommunityPost,
    votePost,
    replyPost,
    toast,
    t,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'joined' | 'topic' | 'phone'>('all');
  const [query, setQuery] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showDeleteInfo, setShowDeleteInfo] = useState(false);

  // Post form
  const [postSlug, setPostSlug] = useState('hyperos');
  const [postAuthor, setPostAuthor] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTag, setPostTag] = useState('Discussion');
  const [postRating, setPostRating] = useState<number>(0);

  // Reply state
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // IMPORTANT: always sort alphabetically by name — never order by member_count
  const sortedCommunities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...INITIAL_COMMUNITIES]
      .sort((a, b) => a.name.localeCompare(b.name))
      .filter((c) => {
        if (filter === 'joined' && !joinedCommunities.includes(c.slug)) return false;
        if (filter === 'topic' && c.kind !== 'topic') return false;
        if (filter === 'phone' && c.kind !== 'phone') return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          (c.codename ?? '').toLowerCase().includes(q)
        );
      });
  }, [filter, joinedCommunities, query]);

  const visiblePosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return communityPosts.filter((p) => {
      if (activeSlug && p.communitySlug !== activeSlug) return false;
      if (filter === 'joined' && !activeSlug && !joinedCommunities.includes(p.communitySlug)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.build.toLowerCase().includes(q)
      );
    });
  }, [communityPosts, activeSlug, filter, joinedCommunities, query]);

  function handleCreatePost() {
    if (!postTitle.trim() || !postBody.trim()) {
      toast('Enter a title and message first.');
      return;
    }
    addCommunityPost({
      communitySlug: postSlug,
      author: postAuthor.trim() || 'Guest owner',
      title: postTitle.trim(),
      body: postBody.trim(),
      tag: postTag,
      build: device.build,
      rating: postRating > 0 ? postRating : undefined,
    });
    setPostTitle('');
    setPostBody('');
    setPostRating(0);
    setShowNewPost(false);
  }

  function handleReply(post: CommunityPost) {
    if (!replyText.trim()) return;
    replyPost(post.id, postAuthor.trim() || 'Guest owner', replyText.trim());
    setReplyText('');
    setReplyOpenId(null);
  }

  return (
    <div className="space-y-4">
      <ScreenTitle
        title={t('nav_communities')}
        subtitle={
          isSupabaseConfigured
            ? 'Alphabetical phone & topic communities'
            : 'Alphabetical phone & topic communities (local preview)'
        }
        action={
          <PrimaryButton className="!min-h-[42px] !px-4 !text-sm" onClick={() => setShowNewPost(true)} icon={<Plus className="w-4 h-4" />}>
            Post
          </PrimaryButton>
        }
      />

      {!isSupabaseConfigured && (
        <WarningBanner
          tone={supabaseConfigIssue === 'secret_key_forbidden' ? 'amber' : 'blue'}
          title={
            supabaseConfigIssue === 'secret_key_forbidden'
              ? 'Use the publishable key instead of a secret key'
              : supabaseConfigIssue === 'invalid_url'
                ? 'Invalid Supabase URL'
                : 'Backend sync configuration'
          }
          body={
            supabaseConfigIssue === 'secret_key_forbidden'
              ? 'A Supabase secret key (sb_secret_...) must never be exposed in the browser. Replace VITE_SUPABASE_PUBLISHABLE_KEY with your public publishable/anon key.'
              : supabaseConfigIssue === 'invalid_url'
                ? 'VITE_SUPABASE_URL must be a valid https:// project URL (for example https://your-project.supabase.co).'
                : 'Connect VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to sync accounts, posts, and replies across devices. Posts created here stay in your browser.'
          }
        />
      )}

      <SearchInput value={query} onChange={setQuery} placeholder="Search communities, codenames, or posts" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedToggle
          value={filter}
          onChange={(v) => { setFilter(v); setActiveSlug(null); }}
          options={[
            { value: 'all', label: 'All' },
            { value: 'joined', label: 'Joined' },
            { value: 'phone', label: 'Phones' },
            { value: 'topic', label: 'Topics' },
          ]}
        />
        {activeSlug && (
          <button
            type="button"
            onClick={() => setActiveSlug(null)}
            className="text-xs font-semibold text-[var(--accent)] cursor-pointer"
          >
            Show all posts
          </button>
        )}
      </div>

      <SectionHeader title="Directory (A–Z)" count={sortedCommunities.length} />
      <div className="grid sm:grid-cols-2 gap-2.5">
        {sortedCommunities.map((c) => {
          const joined = joinedCommunities.includes(c.slug);
          const isSelected = activeSlug === c.slug;
          return (
            <Card
              key={c.id}
              className={`p-4 flex flex-col gap-2 ${isSelected ? 'ring-2 ring-[var(--accent)]' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  className="text-start flex-1 min-w-0 cursor-pointer"
                  onClick={() => setActiveSlug(isSelected ? null : c.slug)}
                >
                  <div className="font-semibold text-[15px] text-[var(--text)] truncate">{c.name}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <StatusTag label={c.kind === 'phone' ? (c.codename ?? 'phone') : 'topic'} tone={c.kind === 'phone' ? 'blue' : 'muted'} />
                    {typeof c.memberCount === 'number' && (
                      <span className="text-[11px] text-[var(--text-faint)] tabular-nums inline-flex items-center gap-1">
                        <Users className="w-3 h-3" /> {c.memberCount}
                      </span>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleJoinCommunity(c.slug)}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                    joined
                      ? 'bg-[var(--card-high)] text-[var(--text)] border border-[var(--stroke)]'
                      : 'bg-[var(--accent)] text-white'
                  }`}
                >
                  {joined ? 'Joined' : 'Join'}
                </button>
              </div>
              <p className="text-xs text-[var(--text-dim)] leading-relaxed">{c.description}</p>
            </Card>
          );
        })}
      </div>

      <SectionHeader
        title={activeSlug ? `Posts in #${activeSlug}` : 'Recent posts'}
        count={visiblePosts.length}
      />
      <div className="space-y-3">
        {visiblePosts.length === 0 ? (
          <Card className="p-6 text-center text-sm text-[var(--text-dim)]">
            No posts here yet. Start the first discussion above.
          </Card>
        ) : (
          visiblePosts.map((p) => (
            <Card key={p.id} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusTag label={`#${p.communitySlug}`} tone="blue" />
                  <StatusTag label={p.tag} tone="muted" />
                  {typeof p.rating === 'number' && p.rating > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--amber)] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current" /> {p.rating}/5
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-[var(--text-faint)] tabular-nums">{p.createdAt}</span>
              </div>

              <h3 className="text-[15px] font-semibold text-[var(--text)] leading-snug">{p.title}</h3>
              <p className="text-[13px] text-[var(--text-dim)] leading-relaxed">{p.body}</p>
              <div className="text-[11px] font-mono-data text-[var(--text-faint)]">
                {p.author} · Build {p.build}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--stroke)]/60">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Upvote"
                    onClick={() => votePost(p.id, 1)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-dim)] hover:text-[var(--accent)] hover:bg-[var(--card-high)] cursor-pointer"
                  >
                    <ArrowBigUp className="w-5 h-5" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums min-w-[24px] text-center">{p.votes}</span>
                  <button
                    type="button"
                    aria-label="Downvote"
                    onClick={() => votePost(p.id, -1)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-dim)] hover:text-[var(--red)] hover:bg-[var(--card-high)] cursor-pointer"
                  >
                    <ArrowBigDown className="w-5 h-5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyOpenId(replyOpenId === p.id ? null : p.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-dim)] hover:text-[var(--text)] px-3 py-1.5 rounded-full hover:bg-[var(--card-high)] cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  {p.replies.length} {p.replies.length === 1 ? 'reply' : 'replies'}
                </button>
              </div>

              {(p.replies.length > 0 || replyOpenId === p.id) && (
                <div className="pt-2 space-y-2 border-t border-[var(--stroke)]/50">
                  {p.replies.map((r) => (
                    <div key={r.id} className="rounded-xl bg-[var(--card-high)] px-3 py-2 text-xs">
                      <div className="flex justify-between text-[var(--text-faint)] mb-0.5">
                        <span className="font-semibold text-[var(--text)]">{r.author}</span>
                        <span>{r.createdAt}</span>
                      </div>
                      <p className="text-[var(--text-dim)]">{r.body}</p>
                    </div>
                  ))}
                  {replyOpenId === p.id && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a helpful reply…"
                        className="flex-1 min-h-[40px] px-3 rounded-full bg-[var(--card-high)] border border-[var(--stroke)] text-xs text-[var(--text)]"
                      />
                      <PrimaryButton className="!min-h-[40px] !px-4 !text-xs" onClick={() => handleReply(p)}>
                        Send
                      </PrimaryButton>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <Card className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-dim)]">
        <span>No ads inside posts. Respectful HyperOS & device discussion only.</span>
        <div className="flex gap-3">
          <button type="button" onClick={() => setShowTerms(true)} className="text-[var(--accent)] font-semibold cursor-pointer">
            Terms
          </button>
          <button type="button" onClick={() => setShowDeleteInfo(true)} className="text-[var(--red)] font-semibold inline-flex items-center gap-1 cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" /> Delete account
          </button>
        </div>
      </Card>

      <Modal open={showNewPost} onClose={() => setShowNewPost(false)} title="Create community post">
        <div className="space-y-3">
          <select
            value={postSlug}
            onChange={(e) => setPostSlug(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          >
            {INITIAL_COMMUNITIES.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={postAuthor}
              onChange={(e) => setPostAuthor(e.target.value)}
              placeholder="Display name (optional)"
              className="min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            />
            <select
              value={postTag}
              onChange={(e) => setPostTag(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
            >
              <option>Discussion</option>
              <option>Update review</option>
              <option>Question</option>
              <option>Tip</option>
              <option>Bug report</option>
            </select>
          </div>
          <input
            type="text"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="Title"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          />
          <textarea
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            rows={4}
            placeholder="Share details, battery feedback, or steps…"
            className="w-full p-3 rounded-xl bg-[var(--card-high)] border border-[var(--stroke)] text-sm text-[var(--text)]"
          />
          <div className="flex items-center justify-between text-xs text-[var(--text-dim)]">
            <span>Auto-filled build: <span className="font-mono-data">{device.build}</span></span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setPostRating(postRating === star ? 0 : star)}
                  className="p-0.5 cursor-pointer"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star className={`w-4 h-4 ${star <= postRating ? 'text-[var(--amber)] fill-current' : 'text-[var(--text-faint)]'}`} />
                </button>
              ))}
            </div>
          </div>
          <PrimaryButton className="w-full" onClick={handleCreatePost}>Publish post</PrimaryButton>
        </div>
      </Modal>

      <Modal open={showTerms} onClose={() => setShowTerms(false)} title="Community guidelines">
        <div className="space-y-2 text-sm text-[var(--text-dim)] leading-relaxed">
          <p>Do not post leaked personal info, unofficial APK mirrors, pirated themes, or passwords/tokens.</p>
          <p>When reviewing a HyperOS update, include your device codename, region, and exact build number so other owners can compare fairly.</p>
        </div>
        <div className="mt-4">
          <OutlineButton onClick={() => setShowTerms(false)}>Close</OutlineButton>
        </div>
      </Modal>

      <Modal open={showDeleteInfo} onClose={() => setShowDeleteInfo(false)} title="Delete community data">
        <div className="space-y-3 text-sm text-[var(--text-dim)] leading-relaxed">
          <p>When connected to Supabase Auth, deleting your account removes your profile and community posts server-side.</p>
          <p>In this local preview, you can clear all saved posts and preferences via browser site storage.</p>
          <GroupDivider />
          <OutlineButton onClick={() => setShowDeleteInfo(false)}>Got it</OutlineButton>
        </div>
      </Modal>
    </div>
  );
}
