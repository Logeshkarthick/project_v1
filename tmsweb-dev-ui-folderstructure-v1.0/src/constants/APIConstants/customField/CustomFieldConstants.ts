export const CUSTOM_FIELD_BASE = `/customField`;
export const FIELD_TYPE_BASE = `${CUSTOM_FIELD_BASE}/fieldTypes`;

export const CUSTOM_FIELD_API = {
  CREATE: `${CUSTOM_FIELD_BASE}/createCustomField`,
  GET_ALL: `${CUSTOM_FIELD_BASE}/getAllCustomFields`,
  GET_BY_ID: (id: string) => `${CUSTOM_FIELD_BASE}/getCustomFieldById/${id}`,
  UPDATE: (id: string) => `${CUSTOM_FIELD_BASE}/updateCustomFieldById/${id}`,
  TOGGLE_STATUS: (id: string) => `${CUSTOM_FIELD_BASE}/toggleStatus/${id}`,
  RENAME: (id: string) => `${CUSTOM_FIELD_BASE}/renameCustomField/${id}`,
  COPY: (id: string) => `${CUSTOM_FIELD_BASE}/copyCustomField/${id}`,
  UPDATE_PROJECT_MAPPINGS: `${CUSTOM_FIELD_BASE}/updateProjectMappings`,
  UPDATE_TEMPLATE_MAPPINGS: `${CUSTOM_FIELD_BASE}/updateTemplateMappings`,
  CUSTOM_FIELD_COUNTS: `${CUSTOM_FIELD_BASE}/getCustomFieldCounts`,
  CUSTOM_FIELD_CREATE_PERMISSION: (employeeId: string) =>
    `${CUSTOM_FIELD_BASE}/createPermission/${employeeId}`,
  CUSTOM_FIELD_EDIT_PERMISSION: (employeeId: string) =>
    `${CUSTOM_FIELD_BASE}/editPermission/${employeeId}`,
  CUSTOM_FIELD_TOGGLE_PERMISSION: (employeeId: string) =>
    `${CUSTOM_FIELD_BASE}/togglePermission/${employeeId}`,
  CUSTOM_FIELD_AUDIT_PERMISSION: (employeeId: string) =>
    `${CUSTOM_FIELD_BASE}/auditLogPermission/${employeeId}`,
  LOOKUP_SOURCES: `${CUSTOM_FIELD_BASE}/lookup/sources`,
  LOOKUP_FIELDS: `${CUSTOM_FIELD_BASE}/lookup/fields`,
  CHECK_CUSTOM_FIELD_NAME_EXISTS_OR_NOT: `${CUSTOM_FIELD_BASE}/exists`,
};

export const FIELD_TYPE_API = {
  CREATE: `${FIELD_TYPE_BASE}/createFieldType`,
  GET_ALL: `${FIELD_TYPE_BASE}/getAllFieldTypes`,
  GET_BY_ID: (id: string) => `${FIELD_TYPE_BASE}/getFieldTypeById/${id}`,
  UPDATE: (id: string) => `${FIELD_TYPE_BASE}/updateFieldTypeById/${id}`,
  DISABLE: (id: string) => `${FIELD_TYPE_BASE}/disableFieldTypeById/${id}`,
  FIELD_TYPE_COUNTS: `${FIELD_TYPE_BASE}/getFieldTypeCounts`,
};
