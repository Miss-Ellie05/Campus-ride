import React, { useState } from "react";
import { androidFolderTree, backendFolderTree } from "../data/architectureData";
import { FileNode } from "../types";
import { Folder, File, ChevronRight, ChevronDown, Copy, Check, Search } from "lucide-react";

export function ArchitectureTab() {
  const [activeRepo, setActiveRepo] = useState<"android" | "backend">("android");
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({
    "CampusRideAndroid": true,
    "CampusRideAndroid/app": true,
    "CampusRideAndroid/app/src": true,
    "CampusRideAndroid/app/src/main": true,
    "CampusRideAndroid/app/src/main/java": true,
    "CampusRideAndroid/app/src/main/java/com.campusride.app": true,
    "CampusRideBackend": true,
    "CampusRideBackend/src": true,
  });
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const folderTree = activeRepo === "android" ? androidFolderTree : backendFolderTree;

  // Automatically select the first file when switching repo
  React.useEffect(() => {
    const findFirstFile = (node: FileNode): FileNode | null => {
      if (node.type === "file") return node;
      if (node.children) {
        for (const child of node.children) {
          const found = findFirstFile(child);
          if (found) return found;
        }
      }
      return null;
    };
    setSelectedFile(findFirstFile(folderTree));
  }, [activeRepo, folderTree]);

  const toggleDirectory = (path: string) => {
    setExpandedDirs((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleCopy = (text?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderTree = (node: FileNode, currentPath = "") => {
    const fullPath = currentPath ? `${currentPath}/${node.name}` : node.name;
    const isExpanded = expandedDirs[fullPath];
    const isDir = node.type === "directory";

    // Subtree filtering
    const matchesQuery = (n: FileNode): boolean => {
      if (n.name.toLowerCase().includes(searchQuery.toLowerCase())) return true;
      if (n.content?.toLowerCase().includes(searchQuery.toLowerCase())) return true;
      if (n.children) return n.children.some(matchesQuery);
      return false;
    };

    if (searchQuery && !matchesQuery(node)) {
      return null;
    }

    return (
      <div key={fullPath} className="pl-4">
        <div
          className={`flex items-center gap-1.5 py-1 px-2 rounded-md text-sm cursor-pointer select-none transition-colors ${
            selectedFile?.name === node.name
              ? "bg-emerald-50 text-emerald-800 font-medium"
              : "hover:bg-slate-100 text-slate-700"
          }`}
          onClick={() => {
            if (isDir) {
              toggleDirectory(fullPath);
            } else {
              setSelectedFile(node);
            }
          }}
        >
          {isDir ? (
            <>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <Folder className="w-4 h-4 text-emerald-600 fill-emerald-100 shrink-0" />
            </>
          ) : (
            <File className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">{node.name}</span>
        </div>

        {isDir && isExpanded && node.children && (
          <div className="border-l border-slate-200 ml-3">
            {node.children.map((child) => renderTree(child, fullPath))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]" id="architecture-tab-workspace">
      {/* Code Repository Selector and Navigation Column */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col">
        <h3 className="text-sm font-semibold tracking-wide uppercase text-slate-500 mb-3" id="arch-header">
          Repository Navigator
        </h3>
        
        {/* Toggle Controls */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg mb-4" id="repo-toggle">
          <button
            onClick={() => setActiveRepo("android")}
            className={`py-1.5 px-3 rounded-md text-xs font-medium transition-all ${
              activeRepo === "android"
                ? "bg-white text-emerald-800 shadow-sm font-semibold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Android (Kotlin)
          </button>
          <button
            onClick={() => setActiveRepo("backend")}
            className={`py-1.5 px-3 rounded-md text-xs font-medium transition-all ${
              activeRepo === "backend"
                ? "bg-white text-emerald-800 shadow-sm font-semibold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Backend (TypeScript)
          </button>
        </div>

        {/* Search input field */}
        <div className="relative mb-3">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search classes or files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
          />
        </div>

        {/* Repository Directory Tree Panel */}
        <div className="flex-1 overflow-y-auto max-h-[500px] bg-slate-50 border border-slate-100 p-2 rounded-lg scrollbar-thin">
          {renderTree(folderTree)}
        </div>
      </div>

      {/* Code Editor Preview Column */}
      <div className="lg:col-span-8 bg-slate-900 rounded-xl overflow-hidden flex flex-col border border-slate-800 shadow-lg min-h-[500px]">
        {/* Editor Title Bar */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {selectedFile ? `${activeRepo === "android" ? "Android" : "Backend"} / ${selectedFile.name}` : "Workspace preview"}
            </span>
          </div>

          {selectedFile && selectedFile.content && (
            <button
              onClick={() => handleCopy(selectedFile.content)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-medium rounded transition-all focus:outline-none border border-slate-700"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Code Content Area */}
        <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed max-h-[600px] scrollbar-thin">
          {selectedFile && selectedFile.content ? (
            <pre className="text-slate-300">
              <code>
                {selectedFile.content.split("\n").map((line, index) => (
                  <div key={index} className="table-row">
                    <span className="table-cell pr-4 text-slate-600 select-none text-right w-8">{index + 1}</span>
                    <span className="table-cell break-all whitespace-pre-wrap">{line}</span>
                  </div>
                ))}
              </code>
            </pre>
          ) : (
            <div className="h-full flex items-center justify-center p-8 text-center text-slate-500">
              <div>
                <File className="w-10 h-10 mx-auto mb-2 opacity-30 text-emerald-500" />
                <p>Select a file from the repository navigator to review full-scale implementation code.</p>
              </div>
            </div>
          )}
        </div>

        {/* Editor Status Bar */}
        <div className="bg-slate-950 px-4 py-2 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between">
          <span>Clean Architecture · MVVM Layered Mapping</span>
          <span>UTF-8 · {selectedFile?.language || "plainText"}</span>
        </div>
      </div>
    </div>
  );
}
