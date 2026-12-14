export interface ViewSystemRoleColumnOptions {
  onOpenWorkforce: (row: any) => void;
  onRename?: (row: any) => void;
  onEdit: (id: string) => void;
  onCopy: (id: string) => void;
  onToggleRequest: (row: any, state: boolean) => void;
}