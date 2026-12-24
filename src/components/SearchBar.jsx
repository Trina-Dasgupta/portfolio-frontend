"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { IoIosSearch } from "react-icons/io";
import Avatar from "./lib/Avatar";
import Link from "next/link";
import { FileText } from "lucide-react";
import { useLook } from "./looks/LookProvider";

// The search looks and reads like the site it borrows its layout from
const STYLES = {
  github: {
    trigger:
      "pr-20 max-[700px]:pr-0 p-1.5 justify-center rounded-md border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800",
    overlay: "bg-black/60 dark:bg-black/80 p-2 backdrop-blur-sm",
    panel:
      "max-w-3xl h-[50%] min-h-[400px] border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#0b0e14] p-3 rounded-lg",
    input:
      "rounded-md py-2.5 bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent",
    placeholder: "Search on this website...",
    heading: "py-2 font-semibold text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400",
    row: "py-2 px-2 rounded-md hover:bg-zinc-100 dark:hover:bg-[#14171d]",
    accent: "group-hover:text-blue-600 dark:group-hover:text-blue-400",
  },
  huggingface: {
    trigger:
      "w-64 max-[700px]:w-auto py-1.5 px-3 max-[700px]:p-1.5 max-[700px]:justify-center rounded-full border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-600",
    overlay: "bg-gray-950/50 p-2 pt-16 backdrop-blur-sm",
    panel:
      "max-w-2xl h-[60%] min-h-[400px] border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b0f19] p-3 rounded-2xl",
    input:
      "rounded-full py-2.5 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-amber-400 focus:border-transparent",
    placeholder: "Search projects, articles, experience...",
    heading: "pt-3 pb-1.5 font-semibold text-sm text-amber-700 dark:text-amber-400",
    row: "py-2 px-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800/70",
    accent: "font-mono group-hover:text-amber-700 dark:group-hover:text-amber-400",
  },
  vscode: {
    trigger:
      "w-96 max-[900px]:w-64 max-[700px]:w-auto h-7 px-2 justify-center rounded-md border-[#cecece] dark:border-[#3c3c3c] bg-white dark:bg-[#232323] text-[#616161] dark:text-[#cccccc] hover:bg-black/5 dark:hover:bg-[#2f2f2f]",
    overlay: "p-0 pt-1 px-2",
    panel:
      "max-w-xl max-h-[60vh] border-[#cecece] dark:border-[#454545] bg-[#f8f8f8] dark:bg-[#222222] p-1.5 rounded-md",
    input:
      "rounded-sm py-1 bg-white dark:bg-[#313131] border-[#005fb8] dark:border-[#0078d4]",
    placeholder: "Search files by name",
    heading: "px-2 pt-2 pb-0.5 text-[11px] text-[#005fb8] dark:text-[#4daafc]",
    row: "py-0.5 px-2 rounded-sm text-[13px] hover:bg-[#e8e8e8] dark:hover:bg-[#04395e]",
    accent: "",
  },
};

export default function SearchBar() {
  const inputRef = useRef(null);
  const { look } = useLook();
  const styles = STYLES[look];
  const [isActive, setIsActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchData, setSearchData] = useState([]);

  useEffect(() => {
    const fetchSearchData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/search`
        );
        const result = await res.json();
        if (result.success) {
          setSearchData(result.data);
        }
      } catch (err) {
        console.error("Failed to fetch search data", err);
      }
    };
    fetchSearchData();
  }, []);

  const filteredSearch = useMemo(() => {
    if (!searchTerm.trim()) return searchData;

    return searchData
      .map(({ key, value }) => ({
        key,
        value: value.filter((item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase())
        ),
      }))
      .filter(({ value }) => value.length > 0);
  }, [searchTerm, searchData]);

  useEffect(() => {
    const handleKey = (e) => {
      const typing = e.target.closest?.("input, textarea, select");
      if (!typing && (e.key === "?" || (e.key === "/" && e.shiftKey))) {
        e.preventDefault();
        setIsActive(true);
      } else if (e.key === "Escape") {
        setIsActive(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (isActive) {
      inputRef.current?.focus();
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
  }, [isActive]);

  return (
    <>
      {/* Search Trigger */}
      <button
        type="button"
        aria-label="Search"
        className={`flex shrink-0 items-center text-sm cursor-pointer border transition-colors select-none ${styles.trigger}`}
        onClick={() => setIsActive(true)}
      >
        <IoIosSearch className={`mr-2 ${look === "github" ? "size-5" : "size-4 max-[700px]:mr-0"}`} />
        {look === "huggingface" && (
          <span className="truncate max-[700px]:hidden">Search projects, articles...</span>
        )}
        {look === "vscode" && <span className="max-[700px]:hidden">portfolio</span>}
        {look === "github" && (
        <span className="flex justify-center items-center max-[700px]:hidden">
          Type{" "}
          <kbd className="mx-2 border-2 rounded-lg border-zinc-300 dark:border-zinc-600 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 py-0.5 px-3 font-mono text-xs">
            Shift + /
          </kbd>{" "}
          to search
        </span>
        )}
      </button>

      {/* Search Modal */}
      {isActive && (
        <div
          className={`min-w-screen min-h-screen fixed inset-0 z-[9999] top-0 left-0 ${styles.overlay}`}
          onClick={() => setIsActive(false)}
        >
          <div
            role="dialog"
            aria-label="Search"
            className={`w-full mx-auto flex flex-col border shadow-2xl overflow-hidden ${styles.panel}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input */}
            <div className="relative">
              {look !== "vscode" && (
                <IoIosSearch className="size-5 absolute top-2.5 left-2.5 text-zinc-400 dark:text-zinc-500" />
              )}
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                ref={inputRef}
                aria-label="Search this website"
                className={`w-full px-2 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 border outline-none transition-shadow text-sm ${
                  look === "vscode" ? "" : "pl-10"
                } ${styles.input}`}
                placeholder={styles.placeholder}
              />
            </div>

            {/* Search Results */}
            <div className="w-full min-h-0 flex-1 my-1.5 overflow-y-auto vscode:p-0 p-2 text-sm scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700 scrollbar-track-transparent">
              {filteredSearch.length === 0 && searchTerm ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="text-zinc-500 dark:text-zinc-400 text-base mb-2">
                    No results found
                  </p>
                  <p className="text-zinc-400 dark:text-zinc-500 text-sm">
                    Try searching with different keywords
                  </p>
                </div>
              ) : (
                filteredSearch.map(({ key, value }) => (
                  <div key={key}>
                    <h2 className={styles.heading}>
                      {key}
                    </h2>
                    {value.map((item) => (
                      <Link
                        href={item.navLink}
                        target={key === "Blogs" ? "_blank" : ""}
                        onClick={() => setIsActive(false)}
                        className={`flex justify-between items-center cursor-pointer transition-colors group ${styles.row}`}
                        key={item.id}
                      >
                        <div className="flex items-center gap-2 w-full min-w-0">
                          {look === "vscode" ? (
                            <FileText className="size-4 shrink-0 text-[#0a7aca] dark:text-[#519aba]" />
                          ) : (
                          <Avatar
                            size="size-5"
                            url={item.avatar || "/profile.jpeg"}
                          />
                          )}
                          <p className="truncate text-zinc-900 dark:text-zinc-100">
                            {look !== "vscode" && (
                            <span className="text-zinc-500 dark:text-zinc-400">
                              Trina-Dasgupta/
                            </span>
                            )}
                            <span className={`transition-colors ${styles.accent}`}>
                              {item.name}
                            </span>
                          </p>
                        </div>
                        <span className="text-zinc-500 dark:text-zinc-400 max-[800px]:hidden shrink-0 ml-2 text-xs font-medium transition-colors">
                          {key === "Projects"
                            ? "Jump"
                            : key === "Blogs"
                            ? "Read"
                            : "Visit"}
                        </span>
                      </Link>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
