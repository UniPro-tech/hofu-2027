"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/auth-client";

type Props = {
  sessionExists: boolean;
};

export default function PostResolutionButton({ sessionExists }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const titleRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const formGenerationRef = useRef(0);

  useEffect(() => {
    if (isOpen) titleRef.current?.focus();
  }, [isOpen]);

  const handleClick = async () => {
    if (sessionExists) {
      formGenerationRef.current += 1;
      setIsOpen(true);
    } else {
      await authClient.signIn.social({
        provider: "unique",
        callbackURL: "/",
      });
    }
  };

  const close = () => {
    formGenerationRef.current += 1;
    setIsOpen(false);
    setContent("");
    setTitle("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const formGeneration = formGenerationRef.current;
    setIsSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ title, content }),
      });
      if (!response.ok) {
        throw new Error(`Failed to post: ${response.status}`);
      }
      if (formGeneration === formGenerationRef.current) {
        close();
      }
      router.refresh();
    } catch {
      if (formGeneration === formGenerationRef.current) {
        setError("投稿に失敗しました。もう一度お試しください。");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="px-10 py-3 rounded-full bg-red-700 hover:bg-red-800 text-white font-medium shadow-md hover:shadow-lg transition-all duration-300 tracking-wider cursor-pointer"
        onClick={handleClick}
      >
        {sessionExists ? "抱負を投稿する" : "ログインして抱負を投稿する"}
      </button>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/50 dark:bg-black/70"
            onClick={close}
            aria-hidden="true"
          />

          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-xl mx-4 bg-white dark:bg-slate-900 rounded-lg shadow-lg dark:shadow-black/50 ring-1 ring-black/5 dark:ring-white/5 p-6 text-slate-900 dark:text-slate-100"
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
          >
            <h2 className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
              抱負を投稿
            </h2>
            <label className="block mb-3">
              <input
                ref={titleRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 border rounded-md bg-white text-slate-900 placeholder-slate-500 border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:border-slate-700"
                placeholder="タイトル（例: 今年の抱負）"
                aria-label="タイトル"
                maxLength={100}
              />
            </label>
            <label className="block">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full min-h-30 p-3 border rounded-md resize-none bg-white text-slate-900 placeholder-slate-500 border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:border-slate-700"
                placeholder="あなたの抱負を入力してください"
                required
                maxLength={5000}
              />
            </label>

            {error && (
              <p
                className="mt-3 text-sm text-red-600 dark:text-red-400"
                role="alert"
              >
                {error}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-100"
                onClick={close}
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-md bg-red-700 hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white dark:bg-red-600 dark:hover:bg-red-700"
              >
                {isSubmitting ? "投稿中..." : "投稿へ進む"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
