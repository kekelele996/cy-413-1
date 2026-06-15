import { Button, List, Statistic, Tag } from 'antd';
import { FileText, RefreshCw, CalendarDays, ClipboardCheck, BookOpen, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { THEME_ECHARTS_COLORS } from '../constants/themes';
import { MOOD_LEVEL_LABELS, MOOD_TAG_LABELS } from '../constants/mood';
import { moodLevelColor, MOOD_TAG_COLORS } from '../utils/moodColor';
import { displayWeekRange, displayDate } from '../utils/dateRange';
import { useWeeklyReportStore } from '../stores/weeklyReportStore';
import type { WeeklyReport } from '../types';

export function WeeklyReports() {
  const { token } = useAuth();
  const { themeName } = useTheme();
  const colors = THEME_ECHARTS_COLORS[themeName];
  const { reports, currentReport, loading, loadReports, loadReport, generateCurrentWeek } = useWeeklyReportStore();
  const [selectedReport, setSelectedReport] = useState<WeeklyReport | null>(null);

  useEffect(() => {
    if (token) {
      loadReports();
    }
  }, [token, loadReports]);

  useEffect(() => {
    if (reports.length && !selectedReport) {
      setSelectedReport(reports[0]);
    }
  }, [reports, selectedReport]);

  const handleGenerateCurrentWeek = async () => {
    const report = await generateCurrentWeek();
    if (report) {
      setSelectedReport(report);
    }
  };

  const handleSelectReport = async (report: WeeklyReport) => {
    setSelectedReport(report);
    await loadReport(report.id);
  };

  const renderTagChart = (tags: string[]) => {
    if (!tags.length) return null;
    const tagData = tags.slice(0, 5).map((tag) => ({
      name: MOOD_TAG_LABELS[tag as keyof typeof MOOD_TAG_LABELS] || tag,
      value: 1,
    }));
    const option = {
      color: tags.map((tag) => MOOD_TAG_COLORS[tag as keyof typeof MOOD_TAG_COLORS] || colors[0]),
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 6, borderColor: 'var(--surface)', borderWidth: 2 },
          label: { show: true, color: 'var(--text)' },
          data: tagData,
        },
      ],
    };
    return <ReactECharts option={option} style={{ height: 220 }} />;
  };

  const renderMoodBar = (avgMood: number) => {
    const percent = (avgMood / 10) * 100;
    return (
      <div style={{ marginTop: 12 }}>
        <div
          style={{
            height: 12,
            borderRadius: 99,
            background: 'var(--surface-strong)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${percent}%`,
              height: '100%',
              background: moodLevelColor(Math.round(avgMood)),
              borderRadius: 99,
              transition: 'width 0.6s ease',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, color: 'var(--muted)', fontSize: 12 }}>
          <span>低落</span>
          <span>普通</span>
          <span>丰盛</span>
        </div>
      </div>
    );
  };

  return (
    <main className="page">
      <h1 className="page-title">心理周报</h1>
      <p className="page-kicker">每周沉淀一次你的心理状态，从情绪均值、高频标签、测评记录和日记要点中观察自己的变化轨迹。</p>

      <section className="toolbar">
        <Button type="primary" icon={<RefreshCw size={14} />} loading={loading} onClick={handleGenerateCurrentWeek}>
          生成本周周报
        </Button>
        <Button icon={<CalendarDays size={14} />}>
          <Link to="/dashboard">返回首页</Link>
        </Button>
      </section>

      <section className="grid two">
        <div className="panel">
          <h2><FileText size={16} style={{ marginRight: 8, verticalAlign: '-2px' }} />历史周报</h2>
          {reports.length ? (
            <List
              dataSource={reports}
              renderItem={(report) => (
                <List.Item
                  key={report.id}
                  onClick={() => handleSelectReport(report)}
                  style={{
                    cursor: 'pointer',
                    padding: '12px 16px',
                    borderRadius: 8,
                    background: selectedReport?.id === report.id ? 'color-mix(in srgb, var(--primary) 12%, transparent)' : 'transparent',
                    marginBottom: 6,
                    border: selectedReport?.id === report.id ? '1px solid var(--border)' : '1px solid transparent',
                  }}
                >
                  <List.Item.Meta
                    avatar={<FileText size={20} style={{ color: 'var(--primary)' }} />}
                    title={<strong>{displayWeekRange(report.week_start, report.week_end)}</strong>}
                    description={
                      <span className="muted">
                        情绪均值 {report.avg_mood} · {report.mood_count} 次记录 · {report.assessment_count} 次测评 · {report.journal_count} 篇日记
                      </span>
                    }
                  />
                </List.Item>
              )}
            />
          ) : (
            <EmptyState title="暂无历史周报" description="点击上方按钮生成本周周报。" />
          )}
        </div>

        {selectedReport ? (
          <div className="panel">
            <h2><TrendingUp size={16} style={{ marginRight: 8, verticalAlign: '-2px' }} />周报详情 · {displayWeekRange(selectedReport.week_start, selectedReport.week_end)}</h2>

            <section className="grid three" style={{ marginBottom: 18 }}>
              <div>
                <Statistic title="当周情绪均值" value={selectedReport.avg_mood} suffix="/ 10" />
                <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>
                  {MOOD_LEVEL_LABELS[Math.round(selectedReport.avg_mood)] || '—'}
                </div>
                {renderMoodBar(selectedReport.avg_mood)}
              </div>
              <div>
                <Statistic title="情绪记录次数" value={selectedReport.mood_count} />
              </div>
              <div>
                <Statistic title="日记篇数" value={selectedReport.journal_count} />
              </div>
            </section>
          </div>
        ) : (
          <div className="panel">
            <h2>周报详情</h2>
            <EmptyState title="请选择或生成周报" description="从左侧选择一份历史周报，或点击上方按钮生成本周的。" />
          </div>
        )}
      </section>

      {selectedReport && (
        <>
          <section className="grid two" style={{ marginTop: 18 }}>
            <div className="panel">
              <h2 style={{ marginBottom: 14 }}><span style={{ marginRight: 8 }}>🏷️</span>高频情绪标签</h2>
              {selectedReport.top_tags.length ? (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                    {selectedReport.top_tags.map((tag) => (
                      <Tag key={tag} color={MOOD_TAG_COLORS[tag]} style={{ padding: '4px 12px', fontSize: 14 }}>
                        {MOOD_TAG_LABELS[tag]}
                      </Tag>
                    ))}
                  </div>
                  {renderTagChart(selectedReport.top_tags)}
                </>
              ) : (
                <EmptyState title="暂无标签数据" description="本周还没有情绪记录。" />
              )}
            </div>

            <div className="panel">
              <h2 style={{ marginBottom: 14 }}><ClipboardCheck size={16} style={{ marginRight: 8, verticalAlign: '-2px' }} />已完成测评 ({selectedReport.assessment_count})</h2>
              {selectedReport.assessment_summary.length ? (
                <div className="timeline-list">
                  {selectedReport.assessment_summary.map((item) => (
                    <div key={item.id} style={{
                      padding: 14,
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'color-mix(in srgb, var(--surface) 92%, var(--primary))',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <strong>{item.title}</strong>
                        <Tag color={item.result_level === 'high' ? 'red' : item.result_level === 'medium' ? 'gold' : 'green'}>
                          {item.result_level === 'high' ? '高风险' : item.result_level === 'medium' ? '中等' : '低风险'}
                        </Tag>
                      </div>
                      <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 6 }}>
                        {displayDate(item.created_at)} · 得分 {item.score}
                      </div>
                      <div style={{ fontSize: 14, color: 'var(--text)' }}>{item.suggestion}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="本周暂无测评记录" description="完成一次心理测评后会出现在这里。" />
              )}
            </div>
          </section>

          <section className="panel" style={{ marginTop: 18 }}>
            <h2 style={{ marginBottom: 14 }}><BookOpen size={16} style={{ marginRight: 8, verticalAlign: '-2px' }} />日记要点 ({selectedReport.journal_count})</h2>
            {selectedReport.journal_highlights.length ? (
              <div className="timeline-list">
                {selectedReport.journal_highlights.map((item) => (
                  <div key={item.id} style={{
                    padding: 16,
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <strong style={{ fontSize: 16 }}>{item.title}</strong>
                      <Tag color={moodLevelColor(item.mood_level)}>
                        情绪 {item.mood_level} · {MOOD_LEVEL_LABELS[item.mood_level]}
                      </Tag>
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 8 }}>
                      {displayDate(item.created_at)}
                    </div>
                    <p style={{ margin: 0, color: 'var(--text)', lineHeight: 1.6 }}>{item.content_snippet}</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="本周暂无日记" description="写一篇日记来沉淀你的思考。" />
            )}
          </section>
        </>
      )}
    </main>
  );
}
