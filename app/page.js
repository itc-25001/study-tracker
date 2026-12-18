
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecords() {
      try {
        const response = await fetch("/api/records", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("学習記録の取得に失敗しました");
        }

        const data = await response.json();
        setRecords(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRecords();

    return () => controller.abort();
  }, []);

  async function addRecord(event) {
    event.preventDefault();

    if (saving) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const newRecord = {
      subject: String(formData.get("subject")).trim(),
      studyContent: String(formData.get("studyContent")).trim(),
      studyDate: String(formData.get("studyDate")),
      minutes: Number(formData.get("minutes")),
    };

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newRecord),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "登録に失敗しました");
      }

      setRecords((prev) => [result, ...prev]);
      form.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>Study Tracker</h1>
      <p>学習記録・復習管理システム</p>

      <h2>学習記録の登録</h2>

      <form onSubmit={addRecord}>
        <label htmlFor="subject">学習科目</label>
        <input
          id="subject"
          name="subject"
          type="text"
          maxLength={100}
          required
        />

        <label htmlFor="studyContent">学習内容</label>
        <textarea
          id="studyContent"
          name="studyContent"
          required
        />

        <label htmlFor="studyDate">学習日</label>
        <input
          id="studyDate"
          name="studyDate"
          type="date"
          required
        />

        <label htmlFor="minutes">学習時間（分）</label>
        <input
          id="minutes"
          name="minutes"
          type="number"
          min="1"
          max="1440"
          required
        />

        <button type="submit" disabled={saving}>
          {saving ? "登録中..." : "登録"}
        </button>
      </form>

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      <h2>今日の復習リスト</h2>
      <p>現在、復習予定はありません。</p>

      <h2>学習記録一覧</h2>

      {loading ? (
        <p>読み込み中...</p>
      ) : records.length === 0 ? (
        <p>学習記録がまだありません。</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
            <tr>
              <th>科目</th>
              <th>学習内容</th>
              <th>学習日</th>
              <th>学習時間</th>
            </tr>
            </thead>

            <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.subject}</td>
                <td>{record.studyContent}</td>
                <td>{record.studyDate.slice(0, 10)}</td>
                <td>{record.minutes}分</td>
              </tr>
            ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
