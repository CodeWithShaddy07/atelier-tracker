'use client';

import { useState, useTransition } from 'react';
import { updateTopicState, updateUnitLectureUrl } from '@/app/actions';

interface TopicItem {
  id: string;
  orderIndex: number;
  title: string;
  notes: string;
  resourceUrl: string | null;
  completed: boolean;
}

interface UnitItem {
  id: string;
  unitNumber: number;
  title: string;
  youtubeEmbedUrl: string;
  topics: TopicItem[];
}

interface SubjectWorkspaceProps {
  subject: {
    id: string;
    code: string;
    name: string;
    semester: number;
    isBacklog: boolean;
    credits: number;
    accentColor: string;
    units: UnitItem[];
  };
}

const REVISION_TAG = '[REV]';

function parseTopicNotes(rawNotes: string) {
  if (rawNotes.startsWith(REVISION_TAG)) {
    return {
      needsRevision: true,
      body: rawNotes.slice(REVISION_TAG.length).trimStart(),
    };
  }
  return {
    needsRevision: false,
    body: rawNotes,
  };
}

function serializeTopicNotes(needsRevision: boolean, body: string) {
  const cleanBody = body.trim();
  if (!needsRevision) return cleanBody;
  return cleanBody ? `${REVISION_TAG} ${cleanBody}` : REVISION_TAG;
}

export default function SubjectWorkspace({ subject }: SubjectWorkspaceProps) {
  const [units, setUnits] = useState<UnitItem[]>(subject.units);
  const [openUnitNum, setOpenUnitNum] = useState<number | null>(
    subject.units[0]?.unitNumber ?? 1
  );

  // Unit video link editor state
  const [editingVideoUnitId, setEditingVideoUnitId] = useState<string | null>(null);
  const [videoUrlDraft, setVideoUrlDraft] = useState('');

  // Topic notes & resource drawer state
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [resourceDraft, setResourceDraft] = useState('');

  const [isPending, startTransition] = useTransition();

  const allTopics = units.flatMap((u) => u.topics);
  const completedTotal = allTopics.filter((t) => t.completed).length;
  const revisionTotal = allTopics.filter(
    (t) => !t.completed && parseTopicNotes(t.notes).needsRevision
  ).length;
  const overallPercent =
    allTopics.length > 0
      ? Math.round((completedTotal / allTopics.length) * 100)
      : 0;

  function handleToggleDrawer(unitNumber: number) {
    setOpenUnitNum((prev) => (prev === unitNumber ? null : unitNumber));
    setEditingVideoUnitId(null);
    setExpandedTopicId(null);
  }

  // 3-state cycle: Unstarted -> Needs Revision -> Mastered -> Unstarted
  function handleCycleTopicStatus(unitId: string, topic: TopicItem) {
    const parsed = parseTopicNotes(topic.notes);

    let nextCompleted = false;
    let nextRevision = false;

    if (!topic.completed && !parsed.needsRevision) {
      // Unstarted -> Needs Revision
      nextCompleted = false;
      nextRevision = true;
    } else if (!topic.completed && parsed.needsRevision) {
      // Needs Revision -> Mastered
      nextCompleted = true;
      nextRevision = false;
    } else {
      // Mastered -> Unstarted
      nextCompleted = false;
      nextRevision = false;
    }

    const nextNotes = serializeTopicNotes(nextRevision, parsed.body);

    setUnits((prev) =>
      prev.map((unit) =>
        unit.id !== unitId
          ? unit
          : {
              ...unit,
              topics: unit.topics.map((t) =>
                t.id === topic.id
                  ? { ...t, completed: nextCompleted, notes: nextNotes }
                  : t
              ),
            }
      )
    );

    startTransition(() => {
      updateTopicState(
        topic.id,
        nextCompleted,
        nextNotes,
        topic.resourceUrl,
        subject.code
      );
    });
  }

  function handleOpenTopicEditor(topic: TopicItem) {
    if (expandedTopicId === topic.id) {
      setExpandedTopicId(null);
      return;
    }
    const parsed = parseTopicNotes(topic.notes);
    setExpandedTopicId(topic.id);
    setNotesDraft(parsed.body);
    setResourceDraft(topic.resourceUrl ?? '');
  }

  function handleSaveTopicNotes(unitId: string, topic: TopicItem) {
    const parsed = parseTopicNotes(topic.notes);
    const nextNotes = serializeTopicNotes(
      topic.completed ? false : parsed.needsRevision,
      notesDraft
    );
    const nextResource = resourceDraft.trim() || null;

    setUnits((prev) =>
      prev.map((unit) =>
        unit.id !== unitId
          ? unit
          : {
              ...unit,
              topics: unit.topics.map((t) =>
                t.id === topic.id
                  ? { ...t, notes: nextNotes, resourceUrl: nextResource }
                  : t
              ),
            }
      )
    );
    setExpandedTopicId(null);

    startTransition(() => {
      updateTopicState(
        topic.id,
        topic.completed,
        nextNotes,
        nextResource,
        subject.code
      );
    });
  }

  function handleStartVideoEdit(unit: UnitItem) {
    setEditingVideoUnitId(unit.id);
    setVideoUrlDraft(unit.youtubeEmbedUrl);
  }

  function handleSaveVideoUrl(unitId: string) {
    startTransition(async () => {
      const normalized = await updateUnitLectureUrl(
        unitId,
        videoUrlDraft,
        subject.code
      );
      setUnits((prev) =>
        prev.map((u) =>
          u.id === unitId ? { ...u, youtubeEmbedUrl: normalized } : u
        )
      );
      setEditingVideoUnitId(null);
    });
  }

  return (
    <div className="mt-8">
      {/* Cream Subject Header */}
      <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#111111] px-3 py-1 font-mono text-xs font-semibold text-[#F7F5EB]">
              {subject.code}
            </span>
            <span className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-3 py-1 text-xs text-[#57554E]">
              Semester {subject.semester} • {subject.credits} Credits
            </span>
            {subject.isBacklog && (
              <span className="rounded-full border border-[#111111] px-3 py-1 text-xs font-medium text-[#111111]">
                Backlog Paper
              </span>
            )}
            {isPending && (
              <span className="font-mono text-xs text-[#57554E]">
                Saving...
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
            {subject.name}
          </h1>
          <p className="mt-2 text-sm text-[#57554E]">
            Click topic numbers to cycle <span className="font-medium text-[#111111]">Unstarted → Revision (!) → Mastered (✓)</span>, or open Notes to attach formulas &amp; PDFs.
          </p>
        </div>

        {/* Minimal Progress Readout */}
        <div className="w-full rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-4 lg:w-80">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#57554E]">
              {completedTotal}/{allTopics.length} Mastered
              {revisionTotal > 0 && ` • ${revisionTotal} Revision`}
            </span>
            <span className="font-mono font-semibold text-[#111111]">
              {overallPercent}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E1D2]">
            <div
              className="h-full rounded-full bg-[#111111] transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Elevated Cream Archival Cabinet Holding the 5 Folder Drawers */}
      <div className="rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-5 text-[#111111] sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-[#DDD9C9] pb-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">
              Unit Folder Drawers
            </h2>
            <p className="text-xs text-[#57554E]">
              {units.length} folders • {allTopics.length} total syllabus topics
            </p>
          </div>
          <span className="font-mono text-xs text-[#57554E]">
            {openUnitNum ? `OPEN: UNIT 0${openUnitNum}` : 'ALL CLOSED'}
          </span>
        </div>

        {/* Stacked Folder Drawers */}
        <div className="space-y-4">
          {units.map((unit) => {
            const isOpen = openUnitNum === unit.unitNumber;
            const unitDone = unit.topics.filter((t) => t.completed).length;
            const unitRev = unit.topics.filter(
              (t) => !t.completed && parseTopicNotes(t.notes).needsRevision
            ).length;
            const unitComplete =
              unit.topics.length > 0 && unitDone === unit.topics.length;

            return (
              <div key={unit.id} className="group">
                {/* Folder Tab Ear */}
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => handleToggleDrawer(unit.unitNumber)}
                    className={`inline-flex items-center gap-2.5 rounded-t-xl border border-b-0 px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                      isOpen
                        ? 'border-[#111111] bg-[#111111] text-[#F7F5EB]'
                        : 'border-[#DDD9C9] bg-[#EFECE0] text-[#57554E] group-hover:border-[#111111]/40 group-hover:text-[#111111]'
                    }`}
                  >
                    <span>FOLDER 0{unit.unitNumber}</span>
                    {unitComplete && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                          isOpen
                            ? 'bg-[#F7F5EB] text-[#111111]'
                            : 'bg-[#111111] text-[#F7F5EB]'
                        }`}
                      >
                        DONE
                      </span>
                    )}
                    {!unitComplete && unitRev > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                          isOpen
                            ? 'bg-[#F7F5EB]/20 text-[#F7F5EB]'
                            : 'border border-[#111111]/40 text-[#111111]'
                        }`}
                      >
                        {unitRev} REV
                      </span>
                    )}
                  </button>
                  <div
                    className={`h-px flex-1 ${
                      isOpen ? 'bg-[#111111]' : 'bg-[#DDD9C9]'
                    }`}
                  />
                </div>

                {/* Folder Body */}
                <div
                  className={`overflow-hidden rounded-b-xl rounded-tr-xl border transition-all duration-200 ${
                    isOpen
                      ? 'border-[#111111] bg-[#FDFCF7] shadow-sm'
                      : 'border-[#DDD9C9] bg-[#F7F5EB]/70 hover:border-[#111111]/40 hover:bg-[#FDFCF7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleDrawer(unit.unitNumber)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div className="min-w-0">
                      <span className="text-base font-semibold tracking-tight text-[#111111] sm:text-lg">
                        Unit {unit.unitNumber}: {unit.title}
                      </span>
                      <p className="mt-0.5 text-xs text-[#57554E]">
                        {unit.youtubeEmbedUrl
                          ? 'Lecture Linked'
                          : 'No Lecture Linked'}{' '}
                        • {unitDone} of {unit.topics.length} mastered
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-3 py-1 font-mono text-xs font-medium text-[#111111] sm:inline-block">
                        {unitDone}/{unit.topics.length}
                      </span>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-180 border-[#111111] bg-[#111111] text-[#F7F5EB]'
                            : 'border-[#DDD9C9] bg-[#F7F5EB] text-[#111111]'
                        }`}
                      >
                        ↓
                      </span>
                    </div>
                  </button>

                  {/* Expandable Drawer Interior */}
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen
                        ? 'grid-rows-[1fr] border-t border-[#DDD9C9] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid grid-cols-1 gap-6 bg-[#FDFCF7] p-5 sm:p-6 lg:grid-cols-12">
                        {/* Left: Video Player + In-Drawer Link Editor */}
                        <div className="lg:col-span-7">
                          <div className="overflow-hidden rounded-xl border border-[#DDD9C9] bg-[#111111]">
                            {unit.youtubeEmbedUrl ? (
                              <div className="aspect-video w-full">
                                <iframe
                                  src={unit.youtubeEmbedUrl}
                                  title={`Unit ${unit.unitNumber}: ${unit.title}`}
                                  className="h-full w-full"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-video w-full flex-col items-center justify-center bg-[#EFECE0] p-6 text-center text-[#57554E]">
                                <p className="text-sm font-semibold text-[#111111]">
                                  No lecture linked for Unit {unit.unitNumber}
                                </p>
                                <p className="mt-1 text-xs">
                                  Click &ldquo;Set Lecture Link&rdquo; below to paste any YouTube video or playlist URL.
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Lecture URL Editor Bar */}
                          <div className="mt-3">
                            {editingVideoUnitId === unit.id ? (
                              <div className="flex flex-col gap-2 rounded-xl border border-[#111111] bg-[#F7F5EB] p-3 sm:flex-row">
                                <input
                                  type="url"
                                  value={videoUrlDraft}
                                  onChange={(e) => setVideoUrlDraft(e.target.value)}
                                  placeholder="Paste youtube.com/watch?v=... or youtu.be/..."
                                  className="flex-1 rounded-lg border border-[#DDD9C9] bg-[#FDFCF7] px-3 py-1.5 font-mono text-xs text-[#111111] placeholder:text-[#57554E]/60 focus:border-[#111111] focus:outline-none"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveVideoUrl(unit.id)}
                                    className="rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-medium text-[#F7F5EB] hover:opacity-90"
                                  >
                                    Save Link
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingVideoUnitId(null)}
                                    className="rounded-lg border border-[#DDD9C9] bg-[#FDFCF7] px-3 py-1.5 text-xs text-[#57554E] hover:text-[#111111]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between px-1 text-xs">
                                <span className="truncate font-mono text-[11px] text-[#57554E]">
                                  {unit.youtubeEmbedUrl
                                    ? 'YouTube Embed Active'
                                    : 'No URL saved'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleStartVideoEdit(unit)}
                                  className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                                >
                                  {unit.youtubeEmbedUrl
                                    ? 'Change Lecture Link'
                                    : '+ Set Lecture Link'}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Right: 3-State Syllabus Checklist + Notes Drawer */}
                        <div className="lg:col-span-5">
                          <div className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/55 p-4 sm:p-5">
                            <div className="flex items-center justify-between border-b border-[#DDD9C9] pb-3">
                              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                                Syllabus Checklist
                              </h3>
                              <span className="font-mono text-xs text-[#57554E]">
                                {unitDone}/{unit.topics.length}
                              </span>
                            </div>

                            <ul className="mt-3 divide-y divide-[#DDD9C9]/70">
                              {unit.topics.map((topic, idx) => {
                                const parsed = parseTopicNotes(topic.notes);
                                const isExpanded = expandedTopicId === topic.id;
                                const hasNotesOrLink =
                                  Boolean(parsed.body) || Boolean(topic.resourceUrl);

                                return (
                                  <li
                                    key={topic.id}
                                    className="py-2 first:pt-0 last:pb-0"
                                  >
                                    <div className="flex items-start justify-between gap-2 rounded-lg p-1.5 transition-colors hover:bg-[#EFECE0]/60">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCycleTopicStatus(unit.id, topic)
                                        }
                                        title="Click to cycle: Unstarted → Revision (!) → Mastered (✓)"
                                        className="flex flex-1 items-start gap-3 text-left"
                                      >
                                        <span
                                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-colors ${
                                            topic.completed
                                              ? 'bg-[#111111] text-[#F7F5EB]'
                                              : parsed.needsRevision
                                              ? 'border-2 border-[#111111] bg-[#EFECE0] text-[#111111]'
                                              : 'border border-[#111111]/35 bg-[#FDFCF7] text-[#111111]'
                                          }`}
                                        >
                                          {topic.completed
                                            ? '✓'
                                            : parsed.needsRevision
                                            ? '!'
                                            : idx + 1}
                                        </span>

                                        <div className="min-w-0 flex-1">
                                          <span
                                            className={`block text-sm leading-snug transition-colors ${
                                              topic.completed
                                                ? 'text-[#57554E]/65 line-through'
                                                : 'font-medium text-[#111111]'
                                            }`}
                                          >
                                            {topic.title}
                                          </span>

                                          {!topic.completed && parsed.needsRevision && (
                                            <span className="mt-0.5 inline-block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#111111]">
                                              Flagged for Revision
                                            </span>
                                          )}
                                        </div>
                                      </button>

                                      <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                                        {topic.resourceUrl && (
                                          <a
                                            href={topic.resourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-md border border-[#DDD9C9] bg-[#FDFCF7] px-2 py-0.5 font-mono text-[10px] font-medium text-[#111111] hover:border-[#111111]"
                                          >
                                            PDF ↗
                                          </a>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => handleOpenTopicEditor(topic)}
                                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                                            isExpanded || hasNotesOrLink
                                              ? 'bg-[#111111] text-[#F7F5EB]'
                                              : 'border border-[#DDD9C9] bg-[#FDFCF7] text-[#57554E] hover:text-[#111111]'
                                          }`}
                                        >
                                          {hasNotesOrLink ? 'Notes •' : 'Notes'}
                                        </button>
                                      </div>
                                    </div>

                                    {/* Expandable Topic Notes & Resource Drawer */}
                                    {isExpanded && (
                                      <div className="mt-2 rounded-xl border border-[#111111] bg-[#FDFCF7] p-3">
                                        <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57554E]">
                                          Formulas &amp; Exam Notes
                                        </label>
                                        <textarea
                                          rows={3}
                                          value={notesDraft}
                                          onChange={(e) =>
                                            setNotesDraft(e.target.value)
                                          }
                                          placeholder="Key theorems, time complexity, or AKTU 7-mark derivation steps..."
                                          className="mt-1 w-full rounded-lg border border-[#DDD9C9] bg-[#F7F5EB]/60 p-2 text-xs text-[#111111] placeholder:text-[#57554E]/60 focus:border-[#111111] focus:outline-none"
                                        />

                                        <label className="mt-2.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57554E]">
                                          Drive / Quantum PDF Link (Optional)
                                        </label>
                                        <input
                                          type="url"
                                          value={resourceDraft}
                                          onChange={(e) =>
                                            setResourceDraft(e.target.value)
                                          }
                                          placeholder="https://drive.google.com/..."
                                          className="mt-1 w-full rounded-lg border border-[#DDD9C9] bg-[#F7F5EB]/60 px-2.5 py-1.5 font-mono text-xs text-[#111111] placeholder:text-[#57554E]/60 focus:border-[#111111] focus:outline-none"
                                        />

                                        <div className="mt-3 flex items-center justify-end gap-2">
                                          <button
                                            type="button"
                                            onClick={() => setExpandedTopicId(null)}
                                            className="rounded-lg border border-[#DDD9C9] px-3 py-1 text-xs text-[#57554E] hover:text-[#111111]"
                                          >
                                            Close
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleSaveTopicNotes(unit.id, topic)
                                            }
                                            className="rounded-lg bg-[#111111] px-3.5 py-1 text-xs font-medium text-[#F7F5EB] hover:opacity-90"
                                          >
                                            Save Notes
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}