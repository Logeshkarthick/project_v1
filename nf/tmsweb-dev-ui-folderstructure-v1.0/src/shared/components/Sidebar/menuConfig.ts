import {
  AdminPanelSettingsOutlined,
  ChecklistOutlined,
  EventNoteOutlined,
  ListAltOutlined,
  PeopleAltOutlined,
} from "@mui/icons-material";
import {
  LayoutDashboard,
  FileText,
  ClipboardList,
  BarChart3,
  Home,
  ArrowBigLeft,
  HomeIcon,
  Folder,
  CalendarClock,
  SlidersVertical,
  CircleUser,
  BellDot,
} from "lucide-react";
 
export const MENU_CONFIG = [
  {
    label: "Home",
    icon: HomeIcon,
    path: "/welcome",
    alwaysVisible: true,
  },
 
  {
    label: "Holiday",
    path: "/holiday",
    icon: EventNoteOutlined,
    adminOnly: true,
  },
 
  {
    label: "Projects",
    icon: Folder,
    path: "/projects/my-projects",
    requiredPermission: "Projects - View own",
  },
 
  {
    label: "Issues Center",
    icon: ClipboardList,
    path: "/issuesCenter",
    requiredPermission: "Tasks - View all",
  },
 
  {
    label: "Timesheet",
    icon: CalendarClock,
    path: "/approver/approver-toggle",
    requiredPermission: "Time entries - View all",
  },
 
  {
    label: "Administration",
    icon: AdminPanelSettingsOutlined,
    children: [
      {
        label: "Employees",
        icon: PeopleAltOutlined,
        path: "/employees",
        requiredPermission: "Workforce - View all details",
      },
      {
        label: "System Role",
        path: "/viewSystemRole",
        icon: ListAltOutlined,
        requiredPermission: "System role - View",
        adminOnly: true
      },
      {
        label: "Custom Fields",
        icon: ListAltOutlined,
        children: [
          {
            label: "View Custom Fields",
            path: "/custom-field",
            icon: ChecklistOutlined,
            requiredPermission: "Custom field - View",
          },
          {
            label: "View Field Types",
            path: "/custom-field/viewFieldTypes",
            icon: ChecklistOutlined,
            requiredPermission: "Custom field - View",
          },
          {
            label: "Templates",
            path: "/custom-field/templates",
            icon: ChecklistOutlined,
            requiredPermission: "Custom field - View",
          },
        ],
      },
      {
  label: "Templates",
  icon: ListAltOutlined,
  children: [
    {
      label: "View Templates",
      path: "/templates/viewAllTemplates",
      icon: ChecklistOutlined,
      requiredPermission: "Template - Create",
    },
    {
      label: "Projects",
      path: "/templates/templateProject",
      icon: ChecklistOutlined,
      requiredPermission: "Template - Create",
    },
    {
      label: "Project Roles",
      path: "/templates/templateProjectroles",
      icon: ChecklistOutlined,
      requiredPermission: "Template - Create",
    },
  ],
},
      {
        label: "Project Role Template Mapping",
        icon: ListAltOutlined,
        requiredPermission: "Project role template mapping - View",
        children: [
          {
            label: "Project Role Templates",
            path: "/project-role-template-mapping/datagridprojectrole",
            icon: ChecklistOutlined,
            requiredPermission: "Project role template mapping - View",
          },
        ],
      },
    ],
  },
 
  {
    label: "Settings",
    icon: SlidersVertical,
    children: [
      {
        label: "Administration",
        path: "/settingsNavbar",
        icon: AdminPanelSettingsOutlined,
        requiredPermission: "System role - View",
        adminOnly: true
      },
    ],
  },
 
  {
    label: "Notification",
    icon: BellDot,
    path: "/notification",
    alwaysVisible: true,
  },
 
  {
    label: "Profile",
    icon: CircleUser,
    alwaysVisible: true,
    children: [
      {
        label: "Sign out",
        path: "/",
        action: "logout",
        icon: ArrowBigLeft,
        alwaysVisible: true,
      },
    ],
  },
];
 
 