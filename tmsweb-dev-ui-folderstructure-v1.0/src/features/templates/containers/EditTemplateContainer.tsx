// // features/templates/containers/EditTemplateContainer.tsx
// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { templateService } from "@/features/templates/services/templateService";
// import { showToast } from "@/utils/Toast/toast";

// import EditTemplateComponent from "../components/EditTemplateComponent";
// import {
//   Section,
//   Field,
//   TemplateSettings,
// } from "../types/editTemplate.types";

// const EditTemplateContainer = () => {
//   const params = useParams();
//   const router = useRouter();
//   const templateId = params?.id as string;

//   const [templateName, setTemplateName] = useState("");
//   const [templateNameError, setTemplateNameError] = useState("");

//   const [sections, setSections] = useState<Section[]>([]);
//   const [fields, setFields] = useState<Field[]>([]);

//   const [isFetching, setIsFetching] = useState(true);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");

//   const [isFieldsDrawerOpen, setIsFieldsDrawerOpen] = useState(true);
//   const [showCancelConfirm, setShowCancelConfirm] = useState(false);
//   const [showPreviewModal, setShowPreviewModal] = useState(false);
//   const [showSettingsModal, setShowSettingsModal] = useState(false);

//   const [templateSettings, setTemplateSettings] = useState<TemplateSettings>({
//     maximumTime: "",
//     spentTime: null,
//     estimatedHours: null,
//   });

//   /* ================= Load Template ================= */
//   useEffect(() => {
//     if (!templateId) return;

//     const loadTemplate = async () => {
//       try {
//         const data = await templateService.getById(templateId);
//         setTemplateName(data.templateName || "");
//         setSections(data.sections || []);
//       } catch (e: any) {
//         setError("Failed to load template");
//         showToast("error", "Failed to load template");
//       } finally {
//         setIsFetching(false);
//       }
//     };

//     loadTemplate();
//   }, [templateId]);

//   /* ================= Actions ================= */
//   const onSave = async () => {
//     if (!templateName.trim()) {
//       setTemplateNameError("Template name is required");
//       return;
//     }

//     try {
//       setIsLoading(true);

//       await templateService.updateById(templateId, {
//         templateName,
//         sections,
//         templateSettings,
//       });

//       showToast("success", "Template updated successfully");
//       router.push("/templates/viewAllTemplates");
//     } catch (e: any) {
//       showToast("error", "Update failed");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const onCancel = () => {
//     router.push("/templates/viewAllTemplates");
//   };

//   return (
//     <EditTemplateComponent
//       templateName={templateName}
//       templateNameError={templateNameError}
//       sections={sections}
//       availableFields={fields.filter((f) => f.active)}

//       isLoading={isLoading}
//       isFetching={isFetching}
//       error={error}

//       isFieldsDrawerOpen={isFieldsDrawerOpen}
//       showCancelConfirm={showCancelConfirm}
//       showPreviewModal={showPreviewModal}
//       showSettingsModal={showSettingsModal}

//       onTemplateNameChange={setTemplateName}
//       onSave={onSave}
//       onCancel={onCancel}

//       setIsFieldsDrawerOpen={setIsFieldsDrawerOpen}
//       setShowCancelConfirm={setShowCancelConfirm}
//       setShowPreviewModal={setShowPreviewModal}
//       setShowSettingsModal={setShowSettingsModal}
//     />
//   );
// };

// export default EditTemplateContainer;


// EditTemplateContainer.tsx
"use client";

import { useEditTemplate } from "../../templates/hooks/Templates/useEditTemplatehooks";
import { EditTemplateComponent } from "../components/EditTemplateComponent";

export default function EditTemplateContainer() {
  const hookProps = useEditTemplate();

  if (hookProps.isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Loading template...
      </div>
    );
  }

  return <EditTemplateComponent {...hookProps} />;
}