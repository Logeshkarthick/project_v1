"use client";

import { templateService } from "@/features/templates/services/templateService";
import axios from "axios";
import React, { useEffect, useMemo, useState } from "react";
import { taskService } from "../services/taskService";

type TaskNode = {
  taskId: string;
  name: string;
  templateName?: string;
  children?: TaskNode[];
};

// ————— Template name cache —————
const templateNameCache = new Map<string, string>();
async function getTemplateName(taskTypeId?: string | null): Promise<string> {
  try {
    if (!taskTypeId) return "";
    const key = String(taskTypeId);
    if (templateNameCache.has(key)) return templateNameCache.get(key)!;
    const data = await templateService.getById(key);
    const name = (data?.templateName || "").toString().trim();
    templateNameCache.set(key, name);
    return name;
  } catch (e: any) {
    if (axios.isAxiosError(e) && e.response?.status === 404) {
      templateNameCache.set(String(taskTypeId), "");
      return "";
    }
    return "";
  }
}

export function HierarchyModal({
  onClose,
  currentTemplateName,
  parentTaskId,
  current,
  childrenList,
  go,
}: {
  onClose: () => void;
  currentTemplateName: string;
  parentTaskId?: string | null;
  current: { taskId: string; name: string; taskTypeId?: string };
  childrenList: any[];
  go: (tid: string) => void;
}) {
  const [parentChain, setParentChain] = useState<TaskNode[]>([]);
  const [root, setRoot] = useState<TaskNode | null>(null);
  const [loading, setLoading] = useState(true);

  // Map any task entity -> TaskNode
  const mapEntityToNode = async (entity: any): Promise<TaskNode> => {
    const tpl = await getTemplateName(entity?.taskTypeId);
    return {
      taskId: entity?.taskId,
      name: entity?.taskName || "",
      templateName: (tpl || "").trim() || "Issue",
      children: [],
    };
  };
  // For seed items lacking taskTypeId
  const ensureSeedNode = async (seed: any): Promise<TaskNode> => {
    if (seed?.taskTypeId) return await mapEntityToNode(seed);
    try {
      const ent = await taskService.getTaskEntityByShortId(seed?.taskId);
      return await mapEntityToNode(ent || seed);
    } catch (e) {
      // const err = e as ApiError;
      // showToast("error", formatErrorForToast(err, "Update failed"));
      return {
        taskId: seed?.taskId,
        name: seed?.taskName || "",
        templateName: "Issue",
        children: [],
      };
    }
  };

  // Children recursion with optional seed for first level
  const buildChildrenTree = async (
    parentShortId: string,
    depth: number
  ): Promise<TaskNode[]> => {
    if (depth <= 0) return [];
    try {
      const subs = await taskService.getChildrenByParentShortId(parentShortId);
      if (!Array.isArray(subs) || subs.length === 0) return [];
      const nodes = await Promise.all(subs.map(mapEntityToNode));
      if (depth > 1) {
        for (const n of nodes)
          n.children = await buildChildrenTree(n.taskId, depth - 1);
      }
      return nodes;
    } catch (e) {
      return [];
    }
  };
  const buildChildrenTreeWithSeed = async (
    parentShortId: string,
    depth: number,
    seed?: any[]
  ): Promise<TaskNode[]> => {
    if (depth <= 0) return [];
    let level1: TaskNode[] = [];
    if (Array.isArray(seed) && seed.length > 0) {
      level1 = await Promise.all(seed.map(ensureSeedNode));
    } else {
      level1 = await buildChildrenTree(parentShortId, 1);
    }
    if (depth > 1) {
      for (const n of level1)
        n.children = await buildChildrenTree(n.taskId, depth - 1);
    }
    return level1;
  };

  // Build parent chain: top-most -> ... -> immediate parent
  const buildParentChain = async (startParentId?: string | null) => {
    const chain: TaskNode[] = [];
    let pid: string | null | undefined = startParentId;
    while (pid) {
      try {
        const ent = await taskService.getTaskEntityByShortId(pid);
        if (!ent) break;
        const node = await mapEntityToNode(ent);
        chain.unshift(node);
        pid = ent.parentTaskId || null;
      } catch (e) {
        // const err = e as ApiError;
        // showToast("error", formatErrorForToast(err, "Update failed"));
        break;
      }
    }
    return chain;
  };

  // Build "current" root with children (seed first level with childrenList)
  const buildRootTree = async (
    currentShortId: string,
    currentName: string,
    currentTplName: string,
    depth: number,
    seed?: any[]
  ): Promise<TaskNode | null> => {
    try {
      const tpl = currentTplName?.trim() ? currentTplName : "Issue";
      const me: TaskNode = {
        taskId: currentShortId,
        name: currentName || "",
        templateName: tpl,
        children: await buildChildrenTreeWithSeed(currentShortId, depth, seed),
      };
      return me;
    } catch {
      return null;
    }
  };

  // Load chain + root
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const chain = await buildParentChain(parentTaskId);
        const depth = 2; // current + grandchildren
        const rootNode = await buildRootTree(
          current.taskId,
          current.name,
          currentTemplateName,
          depth,
          childrenList
        );
        if (!mounted) return;
        setParentChain(chain);
        setRoot(rootNode);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [
    parentTaskId,
    current.taskId,
    current.name,
    currentTemplateName,
    childrenList,
  ]);

  // Merge parents + current + children into one nested tree (fullRoot)
  const fullRoot = useMemo<TaskNode | null>(() => {
    if (!root) return null;
    if (!parentChain.length) return root;
    let wrapped: TaskNode = { ...root };
    for (let i = parentChain.length - 1; i >= 0; i--) {
      const p = parentChain[i];
      wrapped = {
        taskId: p.taskId,
        name: p.name,
        templateName: p.templateName,
        children: [wrapped],
      };
    }
    return wrapped;
  }, [root, parentChain]);

  // Row renderer
  const Row = ({
    template,
    id,
    name,
    bold,
  }: {
    template?: string;
    id: string;
    name: string;
    bold?: boolean;
  }) => {
    const label = (template || "").trim() || "Issue";
    return (
      <div
        className={`flex items-center gap-2 ${bold ? "font-semibold" : ""}`}
        style={{ lineHeight: "1.25rem" }}
      >
        <span className="text-slate-900">{label}</span>
        <span className="text-slate-400">#</span>
        <a
          className="text-[#0077b6] underline underline-offset-2 cursor-pointer hover:text-[#005f8a]"
          onClick={() => go(id)}
          title={`Go to ${label} #${id}`}
        >
          {id}
        </a>
        <span className="text-slate-500">—</span>
        <span className="text-slate-900">
          {name?.trim() ? name : "(Untitled)"}
        </span>
      </div>
    );
  };

  // Tailwind-only tree with elbows/spines
  const Tree = ({ node, currentId }: { node: TaskNode; currentId: string }) => {
    const kids = Array.isArray(node.children) ? node.children : [];
    return (
      <li
        className={[
          "relative",
          "pl-6", // gap from elbow to text
          "my-[6px]", // vertical rhythm
          // vertical spine for this node level
          "before:content-[''] before:absolute before:left-[10px] before:top-0 before:bottom-0 before:w-px before:bg-slate-300",
          // elbow from spine to row
          "after:content-[''] after:absolute after:left-[10px] after:top-[14px] after:w-4 after:border-t after:border-slate-300",
          // stop vertical line at last child
          "last:before:bottom-[14px]",
        ].join(" ")}
      >
        <Row
          template={node.templateName}
          id={node.taskId}
          name={node.name}
          bold={node.taskId === currentId}
        />
        {kids.length > 0 && (
          <ul className="ml-4">
            {kids.map((c) => (
              <Tree key={c.taskId} node={c} currentId={currentId} />
            ))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-[720px] max-w-[95vw] rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="text-base font-semibold text-slate-900">
            Issue Hierarchy
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
            title="Close"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="p-4 text-sm">
          {loading ? (
            <div className="text-slate-500">Loading hierarchy…</div>
          ) : fullRoot ? (
            <div className="pl-2">
              {/* root left gutter so first elbow looks good */}
              <ul className="ml-3">
                <Tree node={fullRoot} currentId={current.taskId} />
              </ul>
            </div>
          ) : (
            <div className="text-slate-500">No hierarchy found.</div>
          )}
        </div>

        <div className="border-t border-slate-200 px-4 py-3 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border rounded-4xl text-[#0077b6] border-[#0077b6] hover:bg-blue-50 hover:cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
