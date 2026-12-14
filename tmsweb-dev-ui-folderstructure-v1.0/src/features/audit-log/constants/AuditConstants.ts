export const AUDIT_BASE = `http://192.168.8.90:8072/worklogz360/logs`

export const AUDIT_API = {

    GET_BY_SERVICE_NAME: (serviceName: string) => `${AUDIT_BASE}?serviceName=${encodeURIComponent(serviceName)}`,

}
