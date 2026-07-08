"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import FloatingHearts from "./FloatingHearts";

type Setting = {
  id: number;
  girlName: string;
  boyName: string;
  anniversary: string;
  loveQuote: string;
};

type Memory = {
  id: number;
  title: string;
  content: string;
  memoryDate: string;
  location: string;
  mood: string;
  imageUrl: string;
};

type Wish = {
  id: number;
  title: string;
  done: boolean;
};

const MOODS = ["💕", "😍", "🥰", "😘", "🌷", "🎂", "🎁", "✈️", "🍿", "🌊", "🌙", "⭐"];
const DATE_COLORS = [
  { bg: "#fce4ec", text: "#e06b96" },
  { bg: "#fde8ef", text: "#d16b90" },
  { bg: "#f9d3e0", text: "#c95d82" },
  { bg: "#fce0eb", text: "#d9789c" },
  { bg: "#f8d0db", text: "#db5c8a" },
  { bg: "#fde4f0", text: "#cd4d7a" },
  { bg: "#fce8f0", text: "#d67193" },
  { bg: "#f9dae5", text: "#cc6689" },
];

function daysBetween(from: string) {
  const start = new Date(from + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return diff + 1; // 包含当天
}

function formatDate(d: string) {
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function LoveApp() {
  const [setting, setSetting] = useState<Setting | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("love_auth");
    if (stored === "0810") {
      setAuthenticated(true);
    }
    setAuthChecked(true);
  }, []);

  const handleAuth = useCallback((pass: string) => {
    if (pass === "0810") {
      localStorage.setItem("love_auth", "0810");
      setAuthenticated(true);
    }
  }, []);

  const [showSettings, setShowSettings] = useState(false);
  const [showMemoryForm, setShowMemoryForm] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);

  const loadAll = useCallback(async () => {
    const [s, m, w] = await Promise.all([
      fetch("/api/settings").then((r) => r.json()),
      fetch("/api/memories").then((r) => r.json()),
      fetch("/api/wishes").then((r) => r.json()),
    ]);
    setSetting(s);
    setMemories(m);
    setWishes(w);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const days = useMemo(
    () => (setting ? Math.max(0, daysBetween(setting.anniversary)) : 0),
    [setting]
  );

  // 特别的日子里程碑
  const nextMilestone = useMemo(() => {
    const marks = [100, 200, 365, 520, 1000, 1314, 2000, 3000, 3650];
    const next = marks.find((x) => x > days);
    return next ? { target: next, remain: next - days } : null;
  }, [days]);

  async function deleteMemory(id: number) {
    await fetch(`/api/memories/${id}`, { method: "DELETE" });
    setMemories((prev) => prev.filter((x) => x.id !== id));
  }

  async function toggleWish(w: Wish) {
    const res = await fetch(`/api/wishes/${w.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !w.done }),
    });
    const updated = await res.json();
    setWishes((prev) => prev.map((x) => (x.id === w.id ? updated : x)));
  }

  async function deleteWish(id: number) {
    await fetch(`/api/wishes/${id}`, { method: "DELETE" });
    setWishes((prev) => prev.filter((x) => x.id !== id));
  }

  const [newWish, setNewWish] = useState("");
  async function addWish() {
    const title = newWish.trim();
    if (!title) return;
    const res = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const w = await res.json();
    setWishes((prev) => [...prev, w]);
    setNewWish("");
  }

  if (!authChecked) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="animate-pulse-heart text-5xl">💗</div>
      </div>
    );
  }

  if (!authenticated) {
    return <PasswordGate onAuth={handleAuth} />;
  }

  if (loading || !setting) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="animate-pulse-heart text-5xl">💗</div>
      </div>
    );
  }

  const doneCount = wishes.filter((w) => w.done).length;

  return (
    <div className="relative">
      <FloatingHearts />

      <div className="relative z-10">
        {/* ===== Hero ===== */}
        <header className="relative mx-auto max-w-5xl px-6 pt-14 pb-8 text-center">
          <p className="font-serif-love text-sm tracking-[0.4em] text-[#e06b96]">
            OUR LOVE STORY
          </p>
          <h1 className="font-serif-love mt-4 text-4xl font-bold leading-tight text-[#7a4a5c] sm:text-6xl">
            {setting.boyName}
            <span className="mx-3 inline-block animate-pulse-heart text-[#f28cae]">
              ♡
            </span>
            {setting.girlName}
          </h1>
          <p className="font-serif-love mx-auto mt-5 max-w-xl text-base text-[#a86e81] sm:text-lg">
            “{setting.loveQuote}”
          </p>

          {/* 天数卡片 */}
          <div className="mx-auto mt-9 max-w-md animate-fade-up rounded-[2rem] border border-white/70 bg-white/70 p-8 shadow-[0_20px_50px_rgba(224,107,150,0.18)] backdrop-blur">
            <p className="text-sm text-[#c07f93]">我们已经相爱了</p>
            <div className="mt-2 flex items-end justify-center gap-2">
              <span className="font-serif-love text-6xl font-bold text-[#e06b96] sm:text-7xl">
                {days}
              </span>
              <span className="mb-2 text-xl text-[#c07f93]">天</span>
            </div>
            <p className="mt-2 text-sm text-[#b5859a]">
              自 {formatDate(setting.anniversary)} 起
            </p>
            {nextMilestone && (
              <div className="mt-4 rounded-full bg-[#fce4ec] px-4 py-2 text-xs text-[#d16b90]">
                距离第 {nextMilestone.target} 天纪念日，还有{" "}
                <b>{nextMilestone.remain}</b> 天 🎉
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setEditingMemory(null);
                setShowMemoryForm(true);
              }}
              className="rounded-full bg-[#e06b96] px-6 py-3 text-sm font-medium text-white shadow-lg shadow-[#e06b96]/30 transition hover:bg-[#d1568a] active:scale-95"
            >
              ✍️ 记录新回忆
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="rounded-full border border-[#f0b8cd] bg-white/70 px-6 py-3 text-sm font-medium text-[#c07f93] transition hover:bg-white active:scale-95"
            >
              ⚙️ 编辑我们的信息
            </button>
          </div>
        </header>

        {/* ===== Timeline ===== */}
        <section className="mx-auto max-w-3xl px-6 py-10">
          <div className="mb-8 text-center">
            <h2 className="font-serif-love text-3xl font-bold text-[#7a4a5c]">
              我们的时光轴
            </h2>
            <p className="mt-2 text-sm text-[#b5859a]">
              一起走过的每一步，都值得被记住 🌸
            </p>
          </div>

          {memories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#f0b8cd] bg-white/50 p-12 text-center text-[#b5859a]">
              还没有回忆记录哦～ 点击上方「记录新回忆」写下第一个甜蜜瞬间吧 💕
            </div>
          ) : (
            <ol className="relative space-y-8 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-[#f7a8c4] before:to-[#fcd7e4] sm:before:left-1/2">
              {memories.map((m, idx) => (
                <li
                  key={m.id}
                  className={`relative animate-fade-up sm:flex ${
                    idx % 2 === 0 ? "sm:flex-row-reverse" : ""
                  }`}
                >
                  {/* 圆点 */}
                  <span className="absolute left-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-white text-lg shadow ring-4 ring-[#fce4ec] sm:left-1/2 sm:-translate-x-1/2">
                    {m.mood}
                  </span>

                  <div className="sm:w-1/2" />
                  <div
                    className={`ml-14 sm:ml-0 sm:w-1/2 ${
                      idx % 2 === 0 ? "sm:pr-12" : "sm:pl-12"
                    }`}
                  >
                    <div
                      className="group cursor-pointer rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_12px_30px_rgba(224,107,150,0.12)] backdrop-blur transition hover:shadow-[0_16px_40px_rgba(224,107,150,0.22)]"
                      onDoubleClick={() => {
                        setEditingMemory(m);
                        setShowMemoryForm(true);
                      }}
                      title="双击编辑"
                    >
                      {m.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={m.imageUrl}
                          alt={m.title}
                          className="mb-3 h-44 w-full rounded-2xl object-cover"
                        />
                      ) : null}
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className="rounded-full px-2.5 py-1"
                          style={{
                            backgroundColor: DATE_COLORS[idx % DATE_COLORS.length].bg,
                            color: DATE_COLORS[idx % DATE_COLORS.length].text,
                          }}
                        >
                          {formatDate(m.memoryDate)}
                        </span>
                        {m.location && (
                          <span className="text-[#b5859a]">📍 {m.location}</span>
                        )}
                      </div>
                      <h3 className="font-serif-love mt-2 text-xl font-bold text-[#7a4a5c]">
                        {m.title}
                      </h3>
                      {m.content && (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#8a6674]">
                          {m.content}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* ===== Wishlist ===== */}
        <section className="mx-auto max-w-2xl px-6 py-10">
          <div className="rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_16px_40px_rgba(224,107,150,0.14)] backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif-love text-2xl font-bold text-[#7a4a5c]">
                想和你一起做的事
              </h2>
              <span className="rounded-full bg-[#fce4ec] px-3 py-1 text-xs text-[#d16b90]">
                {doneCount}/{wishes.length} 已完成
              </span>
            </div>

            <div className="mb-4 flex gap-2">
              <input
                value={newWish}
                onChange={(e) => setNewWish(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addWish()}
                placeholder="例如：一起去看海 🌊"
                className="flex-1 rounded-full border border-[#f0b8cd] bg-white px-4 py-2.5 text-sm text-[#7a4a5c] outline-none focus:border-[#e06b96]"
              />
              <button
                onClick={addWish}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e06b96] text-white transition hover:bg-[#d1568a] active:scale-95"
                title="添加"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>

            <ul className="space-y-2">
              {wishes.length === 0 && (
                <li className="py-6 text-center text-sm text-[#b5859a]">
                  写下你们的小心愿吧～
                </li>
              )}
              {wishes.map((w) => (
                <li
                  key={w.id}
                  className="group flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3"
                >
                  <button
                    onClick={() => toggleWish(w)}
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs transition ${
                      w.done
                        ? "border-[#e06b96] bg-[#e06b96] text-white"
                        : "border-[#f0b8cd] text-transparent hover:bg-[#fce4ec]"
                    }`}
                  >
                    ✓
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      w.done
                        ? "text-[#c3a4af] line-through"
                        : "text-[#7a4a5c]"
                    }`}
                  >
                    {w.title}
                  </span>
                  <button
                    onClick={() => deleteWish(w.id)}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#d98aa3] transition hover:bg-[#fce4ec] hover:text-[#e06b96] sm:opacity-0 sm:group-hover:opacity-100"
                    title="删除"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="pb-12 pt-6 text-center text-xs text-[#c3a4af]">
          made with 💗 for {setting.boyName} & {setting.girlName}
        </footer>
      </div>

      {showSettings && (
        <SettingsModal
          setting={setting}
          onClose={() => setShowSettings(false)}
          onSaved={(s) => {
            setSetting(s);
            setShowSettings(false);
          }}
        />
      )}

      {showMemoryForm && (
        <MemoryModal
          memory={editingMemory}
          onClose={() => setShowMemoryForm(false)}
          onSaved={() => {
            setShowMemoryForm(false);
            loadAll();
          }}
          onDelete={deleteMemory}
        />
      )}
    </div>
  );
}

/* ============ 设置弹窗 ============ */
function SettingsModal({
  setting,
  onClose,
  onSaved,
}: {
  setting: Setting;
  onClose: () => void;
  onSaved: (s: Setting) => void;
}) {
  const [form, setForm] = useState(setting);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const s = await res.json();
    setSaving(false);
    onSaved(s);
  }

  return (
    <Modal title="我们的信息" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="她的名字">
            <input
              className="modal-input"
              value={form.girlName}
              onChange={(e) => setForm({ ...form, girlName: e.target.value })}
            />
          </Field>
          <Field label="他的名字">
            <input
              className="modal-input"
              value={form.boyName}
              onChange={(e) => setForm({ ...form, boyName: e.target.value })}
            />
          </Field>
        </div>
        <Field label="恋爱纪念日">
          <input
            type="date"
            className="modal-input"
            value={form.anniversary}
            onChange={(e) => setForm({ ...form, anniversary: e.target.value })}
          />
        </Field>
        <Field label="我们的爱情宣言">
          <textarea
            rows={2}
            className="modal-input resize-none"
            value={form.loveQuote}
            onChange={(e) => setForm({ ...form, loveQuote: e.target.value })}
          />
        </Field>
      </div>
      <ModalActions onClose={onClose} onSave={save} saving={saving} />
    </Modal>
  );
}

/* ============ 回忆弹窗 ============ */
function MemoryModal({
  memory,
  onClose,
  onSaved,
  onDelete,
}: {
  memory: Memory | null;
  onClose: () => void;
  onSaved: () => void;
  onDelete?: (id: number) => void;
}) {
  const [form, setForm] = useState({
    title: memory?.title ?? "",
    content: memory?.content ?? "",
    memoryDate: memory?.memoryDate ?? todayStr(),
    location: memory?.location ?? "",
    mood: memory?.mood ?? "💕",
    imageUrl: memory?.imageUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(memory?.imageUrl || null);

  function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // 限制 5MB
    if (file.size > 5 * 1024 * 1024) {
      setError("图片不能超过 5MB 哦～");
      return;
    }
    // 显示预览
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    // 读取为 base64
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  }

  function removeImage() {
    setImagePreview(null);
    setForm((prev) => ({ ...prev, imageUrl: "" }));
  }

  async function save() {
    if (!form.title.trim() || !form.memoryDate) {
      setError("标题和日期是必填的哦～");
      return;
    }
    setSaving(true);
    const url = memory ? `/api/memories/${memory.id}` : "/api/memories";
    const method = memory ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      setError("保存失败，请重试");
      return;
    }
    onSaved();
  }

  return (
    <Modal title={memory ? "编辑回忆" : "记录新回忆"} onClose={onClose}>
      <div className="space-y-4">
        <Field label="标题">
          <input
            className="modal-input"
            placeholder="第一次牵手 / 一起看的电影..."
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="日期">
            <input
              type="date"
              className="modal-input"
              value={form.memoryDate}
              onChange={(e) =>
                setForm({ ...form, memoryDate: e.target.value })
              }
            />
          </Field>
          <Field label="地点">
            <input
              className="modal-input"
              placeholder="在哪里呢～"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </Field>
        </div>
        <Field label="心情图标">
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setForm({ ...form, mood: m })}
                className={`grid h-9 w-9 place-items-center rounded-full text-lg transition ${
                  form.mood === m
                    ? "bg-[#e06b96] ring-2 ring-[#f7a8c4]"
                    : "bg-[#fce4ec] hover:bg-[#f9d3e0]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </Field>
        <Field label="照片（可选）">
          {imagePreview ? (
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="预览"
                className="h-32 w-auto rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-[#e06b96] text-xs text-white shadow"
              >
                ✕
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-[#f0b8cd] bg-[#fff7fa] px-4 py-4 text-sm text-[#c07f93] transition hover:border-[#e06b96] hover:bg-white">
              <span className="text-xl">📷</span>
              <span>点击上传照片</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFile}
                className="hidden"
              />
            </label>
          )}
        </Field>
        <Field label="想说的话">
          <textarea
            rows={4}
            className="modal-input resize-none"
            placeholder="写下这一天的心情吧～"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
        </Field>
        {error && <p className="text-sm text-[#e06b96]">{error}</p>}
      </div>
      <ModalActions
        onClose={onClose}
        onSave={save}
        saving={saving}
        onDelete={
          memory && onDelete
            ? () => {
                onDelete(memory.id);
                onClose();
              }
            : undefined
        }
      />
    </Modal>
  );
}

/* ============ 通用组件 ============ */
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#7a4a5c]/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-[2rem] bg-white p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif-love mb-5 text-2xl font-bold text-[#7a4a5c]">
          {title}
        </h3>
        {children}
      </div>
      <style>{`
        .modal-input {
          width: 100%;
          border-radius: 0.9rem;
          border: 1px solid #f0b8cd;
          background: #fff7fa;
          padding: 0.6rem 0.9rem;
          font-size: 0.9rem;
          color: #7a4a5c;
          outline: none;
        }
        .modal-input:focus { border-color: #e06b96; background: #fff; }
      `}</style>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-[#c07f93]">
        {label}
      </span>
      {children}
    </label>
  );
}

function ModalActions({
  onClose,
  onSave,
  saving,
  onDelete,
}: {
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
  onDelete?: () => void;
}) {
  return (
    <div className="mt-6 flex justify-end gap-3">
      {onDelete && (
        <button
          onClick={() => {
            if (confirm("确定要删除这段回忆吗？")) onDelete();
          }}
          className="rounded-full px-5 py-2.5 text-sm text-[#d98aa3] transition hover:bg-[#fce4ec]"
        >
          🗑️ 删除
        </button>
      )}
      <button
        onClick={onClose}
        className="rounded-full px-5 py-2.5 text-sm text-[#c07f93] transition hover:bg-[#fce4ec]"
      >
        取消
      </button>
      <button
        onClick={onSave}
        disabled={saving}
        className="rounded-full bg-[#e06b96] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#d1568a] active:scale-95 disabled:opacity-60"
      >
        {saving ? "保存中..." : "保存 💾"}
      </button>
    </div>
  );
}

/* ============ 密码校验门 ============ */
function PasswordGate({ onAuth }: { onAuth: (pass: string) => void }) {
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);

  function tryAuth() {
    if (input === "0810") {
      onAuth(input);
    } else {
      setShake(true);
      setInput("");
      setTimeout(() => setShake(false), 500);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-[#fff7fa] to-[#fdeff4] p-6">
      <div
        className={`w-full max-w-sm animate-fade-up rounded-[2rem] border border-white/70 bg-white/80 p-8 shadow-[0_20px_50px_rgba(224,107,150,0.18)] backdrop-blur ${shake ? "animate-[shake_0.4s_ease]" : ""}`}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 text-5xl">💕</div>
          <h2 className="font-serif-love mb-2 text-2xl font-bold text-[#7a4a5c]">
            我们的恋爱纪念册
          </h2>
          <p className="mb-6 text-sm text-[#b5859a]">请输入密码进入</p>
        </div>
        <input
          type="password"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && tryAuth()}
          placeholder="输入密码"
          className="modal-input mb-4 text-center text-lg tracking-[0.3em]"
          autoFocus
        />
        <button
          onClick={tryAuth}
          className="w-full rounded-full bg-[#e06b96] py-3 text-sm font-medium text-white shadow-lg shadow-[#e06b96]/30 transition hover:bg-[#d1568a] active:scale-95"
        >
          进入 💗
        </button>
      </div>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          50% { transform: translateX(8px); }
          75% { transform: translateX(-6px); }
        }
        .modal-input {
          width: 100%;
          border-radius: 0.9rem;
          border: 1px solid #f0b8cd;
          background: #fff7fa;
          padding: 0.6rem 0.9rem;
          font-size: 0.9rem;
          color: #7a4a5c;
          outline: none;
        }
        .modal-input:focus { border-color: #e06b96; background: #fff; }
      `}</style>
    </div>
  );
}
