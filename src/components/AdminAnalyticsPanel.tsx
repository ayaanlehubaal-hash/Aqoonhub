import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, TrendingUp, Users, DollarSign, Award } from 'lucide-react';
import {
  COURSE_CATEGORIES,
  Course,
  EnrolmentRecord,
  LanguageItem,
  OrderRecord,
} from '../types';

interface AdminAnalyticsPanelProps {
  courses: Course[];
  enrolments: EnrolmentRecord[];
  orders: OrderRecord[];
  languages: LanguageItem[];
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const COLORS = ['#006A47', '#0B8F62', '#34A87E', '#67C29E', '#9AD6BE', '#C98A18'];

export const AdminAnalyticsPanel: React.FC<AdminAnalyticsPanelProps> = ({
  courses,
  enrolments,
  orders,
  languages,
  onNotify,
}) => {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const multiplier = range === '7d' ? 0.3 : range === '30d' ? 0.65 : range === '90d' ? 0.88 : 1;

  const totalEnrols = useMemo(() => {
    const base = courses.reduce((s, c) => s + c.studentsCount, 0) + enrolments.length;
    return Math.round(base * multiplier);
  }, [courses, enrolments, multiplier]);

  const demoRevenue = useMemo(() => {
    const orderRev = orders
      .filter((o) => o.status === 'completed_demo')
      .reduce((s, o) => s + o.total, 0);
    const est = courses.reduce((s, c) => s + c.price * Math.round(c.studentsCount * 0.08), 0);
    return Math.round((est * multiplier + orderRev) * 100) / 100;
  }, [courses, orders, multiplier]);

  const quizPassRate = useMemo(() => {
    const scores: number[] = [];
    enrolments.forEach((e) => {
      if (e.quizScores) Object.values(e.quizScores).forEach((s) => scores.push(s));
    });
    if (scores.length === 0) return 82;
    const passed = scores.filter((s) => s >= 70).length;
    return Math.round((passed / scores.length) * 100);
  }, [enrolments]);

  const activeStudents = useMemo(() => {
    return Math.max(enrolments.length, Math.round(totalEnrols * 0.38));
  }, [enrolments, totalEnrols]);

  const timelineData = useMemo(() => {
    const points =
      range === '7d'
        ? ['Sab', 'Ax', 'Isn', 'Tal', 'Arb', 'Kha', 'Jum']
        : range === '30d'
        ? ['T1', 'T2', 'T3', 'T4']
        : ['Sep', 'Okt', 'Nof', 'Dis'];
    return points.map((label, idx) => ({
      label,
      arday: Math.round((120 + idx * 45 + courses.length * 6) * multiplier),
      dakhli: Math.round((950 + idx * 380 + orders.length * 40) * multiplier),
    }));
  }, [range, courses.length, orders.length, multiplier]);

  const popularCourses = useMemo(
    () =>
      [...courses]
        .sort((a, b) => b.studentsCount - a.studentsCount)
        .slice(0, 5)
        .map((c) => ({
          name: c.title.length > 22 ? c.title.slice(0, 22) + '…' : c.title,
          arday: c.studentsCount,
        })),
    [courses]
  );

  const categoryData = useMemo(
    () =>
      COURSE_CATEGORIES.map((cat) => ({
        name: cat,
        value: courses.filter((c) => c.category === cat).reduce((s, c) => s + c.studentsCount, 0),
      })).filter((d) => d.value > 0),
    [courses]
  );

  const languageData = useMemo(
    () =>
      languages
        .filter((l) => l.active)
        .map((l) => ({
          name: l.nameSo,
          koorsooyin: courses.filter(
            (c) => (c.languages || [c.primaryLanguage || 'so']).includes(l.code)
          ).length,
        })),
    [courses, languages]
  );

  const handleExportCsv = () => {
    const rows = [
      ['Koorso', 'Qaybta', 'Qiimaha (USD)', 'Ardayda', 'Qiimaynta'],
      ...courses.map((c) => [
        `"${c.title.replace(/"/g, '""')}"`,
        c.category,
        String(c.price),
        String(c.studentsCount),
        String(c.rating),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aqoonhub-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Warbixinta CSV (placeholder) waa la soo dejiyay.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Falanqaynta & Warbixinaha Madasha
          </h2>
          <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">
            Xogta waxaa laga soo ururiyay app-ka iyo qiyaas tijaabo ah (revenue placeholder).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['7d', '30d', '90d', 'all'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                range === r
                  ? 'bg-[#006A47] text-white'
                  : 'bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-[#4E5D53] dark:text-[#A3B8AC]'
              }`}
            >
              {r === 'all' ? 'Dhammaan' : r.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#006A47]/30 bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] text-xs font-semibold hover:opacity-90"
          >
            <Download className="w-3.5 h-3.5" />
            Soo Dejiso CSV
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Isdiiwaangelinno', value: totalEnrols.toLocaleString(), icon: TrendingUp },
          { label: 'Dakhli (Placeholder)', value: `$${demoRevenue.toLocaleString()}`, icon: DollarSign },
          { label: 'Arday Firfircoon', value: activeStudents.toLocaleString(), icon: Users },
          { label: 'Gudbidda Imtixaannada', value: `${quizPassRate}%`, icon: Award },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between text-[#006A47] dark:text-[#6EE0B0]">
                <span className="text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC]">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF] tabular-nums">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Timeline & Revenue Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
          <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Isdiiwaangelinta Waqtiga (Arday)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DC" strokeOpacity={0.4} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7A70' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B7A70' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="arday"
                  stroke="#006A47"
                  fill="#0B8F62"
                  fillOpacity={0.2}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
          <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Dakhliga Tijaabada (USD Placeholder)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DC" strokeOpacity={0.4} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7A70' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B7A70' }} />
                <Tooltip />
                <Bar dataKey="dakhli" fill="#0B8F62" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Pie + Language Bar + Popular Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
          <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Qaybaha Koorsooyinka
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={78}>
                  {categoryData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
          <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            Koorsooyinka Luqadaha
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={languageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE6DC" strokeOpacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B7A70' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6B7A70' }} />
                <Tooltip />
                <Bar dataKey="koorsooyin" fill="#006A47" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-6 space-y-4">
          <h3 className="font-editorial text-lg font-semibold text-[#171D19] dark:text-[#ECF4EF]">
            5-ta Koorso ee Ugu Caansan
          </h3>
          <ul className="space-y-3">
            {popularCourses.map((c, idx) => (
              <li key={c.name} className="flex items-center justify-between gap-3 text-xs">
                <span className="truncate text-[#171D19] dark:text-[#ECF4EF] font-medium">
                  {idx + 1}. {c.name}
                </span>
                <span className="font-mono font-semibold text-[#006A47] dark:text-[#6EE0B0] shrink-0">
                  {c.arday.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
