// src/utils/sla/session.ts
export type SessionUser = {
  empId: string;
  empName: string;
  email?: string;
};

type MaybeUser = Partial<SessionUser>;

function parseJSON<T = any>(v: string | null): T | null {
  if (!v) return null;
  try {
    return JSON.parse(v) as T;
  } catch {
    return null;
  }
}

/**
 * Try reading by multiple conventions:
 * 1) JSON blob "session_user": { empId, empName }
 * 2) Flat keys: empId, empName
 * 3) Dot-notation keys: "modify.workforceNumber", "modify.workforceName"
 * 4) JSON blob "modify": { workforceNumber, workforceName }
 */
function readFromWebStorage(): MaybeUser {
  if (typeof window === 'undefined') return {};

  // 1) JSON blob: session_user
  const jsonBlob =
    window.sessionStorage.getItem('session_user') ??
    window.localStorage.getItem('session_user');
  const blob = parseJSON<any>(jsonBlob);
  if (blob?.empId && blob?.empName) {
    return { empId: blob.empId, empName: blob.empName, email: blob.email };
  }

  // 2) Flat keys
  const flatEmpId =
    window.sessionStorage.getItem('empId') ??
    window.localStorage.getItem('empId');
  const flatEmpName =
    window.sessionStorage.getItem('empName') ??
    window.localStorage.getItem('empName');
  if (flatEmpId && flatEmpName) {
    return { empId: flatEmpId, empName: flatEmpName };
  }

  // 3) Dot-notation keys stored literally
  const dotEmpId =
    window.sessionStorage.getItem('modify.workforceNumber') ??
    window.localStorage.getItem('modify.workforceNumber');
  const dotEmpName =
    window.sessionStorage.getItem('modify.workforceName') ??
    window.localStorage.getItem('modify.workforceName');
  if (dotEmpId && dotEmpName) {
    return { empId: dotEmpId, empName: dotEmpName };
  }

  // 4) JSON blob "modify": { workforceNumber, workforceName }
  const modifyJson =
    window.sessionStorage.getItem('modify') ??
    window.localStorage.getItem('modify');
  const modify = parseJSON<any>(modifyJson);
  if (modify?.workforceNumber && modify?.workforceName) {
    return {
      empId: String(modify.workforceNumber),
      empName: String(modify.workforceName),
    };
  }

  return {};
}

function readFromCookie(): MaybeUser {
  if (typeof document === 'undefined') return {};
  try {
    const cookies = Object.fromEntries(
      (document.cookie || '')
        .split(';')
        .map((c) => c.trim())
        .filter(Boolean)
        .map((c) => {
          const [k, ...rest] = c.split('=');
          return [decodeURIComponent(k), decodeURIComponent(rest.join('='))];
        }),
    );

    // cookie "session_user" as JSON
    if (cookies['session_user']) {
      const u = parseJSON<any>(cookies['session_user']);
      if (u?.empId && u?.empName) {
        return { empId: String(u.empId), empName: String(u.empName), email: u?.email };
      }
    }

    // cookie "modify" as JSON
    if (cookies['modify']) {
      const m = parseJSON<any>(cookies['modify']);
      if (m?.workforceNumber && m?.workforceName) {
        return {
          empId: String(m.workforceNumber),
          empName: String(m.workforceName),
        };
      }
    }

    // cookie keys with dot names (less common but support it)
    const cDotId = cookies['modify.workforceNumber'];
    const cDotName = cookies['modify.workforceName'];
    if (cDotId && cDotName) {
      return { empId: String(cDotId), empName: String(cDotName) };
    }

    return {};
  } catch {
    return {};
  }
}

export function getSessionUser(): SessionUser | null {
  const a = readFromWebStorage();
  const b = readFromCookie();

  const empId = a.empId ?? b.empId;
  const empName = a.empName ?? b.empName;
  const email = a.email ?? b.email;

  if (empId && empName) return { empId, empName, email };
  return null;
}
