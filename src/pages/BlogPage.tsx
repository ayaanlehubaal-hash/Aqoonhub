import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Clock, Search } from 'lucide-react';
import { BlogCategory, BlogPost } from '../types';
import { EmptyState } from '../components/LoadingStates';

interface BlogPageProps {
  posts: BlogPost[];
  selectedPostId?: string | null;
  onSelectPost: (id: string | null) => void;
}

const BLOG_CATEGORIES: ('Dhammaan' | BlogCategory)[] = [
  'Dhammaan',
  'Shaqooyin',
  'Teknoloojiyad',
  'Talooyin Waxbarasho',
  'Wararka AqoonHub',
];

export const BlogPage: React.FC<BlogPageProps> = ({
  posts,
  selectedPostId,
  onSelectPost,
}) => {
  const [category, setCategory] = useState<'Dhammaan' | BlogCategory>('Dhammaan');
  const [search, setSearch] = useState('');

  const published = useMemo(() => posts.filter((p) => p.published), [posts]);

  const selected = useMemo(
    () => (selectedPostId ? published.find((p) => p.id === selectedPostId) || null : null),
    [selectedPostId, published]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return published
      .filter((p) => category === 'Dhammaan' || p.category === category)
      .filter(
        (p) =>
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q)
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [published, category, search]);

  if (selected) {
    const related = published
      .filter((p) => p.id !== selected.id && p.category === selected.category)
      .slice(0, 3);
    const fallbackRelated =
      related.length > 0 ? related : published.filter((p) => p.id !== selected.id).slice(0, 2);

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <button
          type="button"
          onClick={() => onSelectPost(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0] hover:underline"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          Ku noqo Wararka & Blog
        </button>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC]">
            <span className="font-semibold text-[#006A47] dark:text-[#6EE0B0]">
              {selected.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {selected.readTimeMinutes} daqiiqo akhris
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={selected.createdAt}>
              {new Date(selected.createdAt).toLocaleDateString('so-SO')}
            </time>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF] leading-tight">
            {selected.title}
          </h1>
          <p className="text-lg text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed">
            {selected.excerpt}
          </p>
          <p className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]">
            Waxaa qoray: <span className="text-[#006A47] dark:text-[#6EE0B0]">{selected.authorName}</span> — {selected.authorRole}
          </p>
        </header>

        <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-[#E7F2E8] dark:bg-[#1C3027] border border-[#DCE6DC] dark:border-[#24382F]">
          <img
            src={selected.coverImage}
            alt={selected.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-5 text-base sm:text-[1.0625rem] text-[#171D19] dark:text-[#E2EDE6] leading-[1.85] whitespace-pre-line">
          {selected.content}
        </div>

        {fallbackRelated.length > 0 && (
          <section className="pt-10 border-t border-[#DCE6DC] dark:border-[#24382F] space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              Maqaallo La Xiriira
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {fallbackRelated.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onSelectPost(post.id)}
                  className="text-start bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-5 hover:border-[#006A47]/45 transition-colors space-y-2"
                >
                  <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                    {post.category}
                  </p>
                  <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC] line-clamp-2">
                    {post.excerpt}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
            Wararka & Blog
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Maqaallo ku saabsan xirfadaha, shaqooyinka, iyo teknoolojiyadda.
          </h1>
        </div>
        <div className="w-full md:w-80">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F]">
            <Search className="w-4 h-4 text-[#6B7A70] shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Raadi maqaal..."
              aria-label="Raadi maqaal"
              className="w-full bg-transparent text-sm text-[#171D19] dark:text-[#ECF4EF] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Qaybaha blog-ga">
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              category === cat
                ? 'bg-[#006A47] text-white'
                : 'bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC] hover:text-[#171D19] dark:hover:text-[#ECF4EF]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="Maqaal lama helin"
          description="Wax maqaal ah kuma jiro raadintan ama qaybtan."
          actionLabel="Muuji dhammaan maqaallada"
          onAction={() => {
            setCategory('Dhammaan');
            setSearch('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onSelectPost(post.id)}
              className="text-start group bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl overflow-hidden hover:-translate-y-1.5 hover:border-[#006A47]/45 dark:hover:border-[#6EE0B0]/45 hover:shadow-[0_22px_40px_-24px_rgba(0,106,71,0.28)] transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#E7F2E8] dark:bg-[#1C3027]">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-[#6B7A70] dark:text-[#89A295]">
                  <span className="font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                    {post.category}
                  </span>
                  <span>{post.readTimeMinutes} daq</span>
                </div>
                <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF] group-hover:text-[#006A47] dark:group-hover:text-[#6EE0B0] transition-colors leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] line-clamp-3 leading-relaxed">
                  {post.excerpt}
                </p>
                <div className="mt-auto pt-3 border-t border-[#EBF2EB] dark:border-[#24382F] flex items-center justify-between text-xs text-[#6B7A70] dark:text-[#89A295]">
                  <span className="font-medium text-[#171D19] dark:text-[#ECF4EF]">
                    {post.authorName}
                  </span>
                  <span>{new Date(post.createdAt).toLocaleDateString('so-SO')}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
