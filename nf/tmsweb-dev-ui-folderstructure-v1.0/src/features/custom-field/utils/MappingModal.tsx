"use client";
import { useState, useEffect } from "react";

interface MappingModalProps {
  open: boolean;
  onClose: () => void;
  templates: any[];
  selectedTemplates: string[];
  onSave: (templates: string[]) => void;
}

const MappingModal = ({
  open,
  onClose,
  templates,
  selectedTemplates,
  onSave,
}: MappingModalProps) => {
  const [templateIds, setTemplateIds] = useState<string[]>(selectedTemplates);

  useEffect(() => {
    if (open) {
      setTemplateIds(selectedTemplates);
    }
  }, [open, selectedTemplates]);

  if (!open) return null;

  const toggle = (id: string) => {
    setTemplateIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setTemplateIds(
      templateIds.length === templates.length
        ? []
        : templates.map((t) => t.id)
    );
  };


  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center"> 

      <div className="bg-white w-[900px] rounded-lg shadow-lg p-6"> 

 

        <h2 className="text-xl text-black mb-4">Template Mapping</h2> 

 

        <div className="flex items-center gap-2 mb-3"> 

          <input 

            type="checkbox" 

            checked={templateIds.length === templates.length} 

            onChange={toggleAll} 

          /> 

          <span className="text-sm text-black"> 

            Templates Mapped ({templateIds.length}) 

          </span> 

        </div> 

 

        <div className="grid grid-cols-4 gap-3 max-h-[350px] overflow-auto"> 

          {templates.map((t) => ( 

            <label key={t.id} className="flex gap-2 items-center"> 

              <input 

                type="checkbox" 

                checked={templateIds.includes(t.id)} 

                onChange={() => toggle(t.id)} 

              /> 

              <span className="text-sm text-black">{t.templateName}</span> 

            </label> 

          ))} 

        </div> 

 

        <div className="flex justify-end gap-3 mt-6">
          {/* Cancel button */}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm border border-[#0077b6] text-[#0077b6] hover:cursor-pointer rounded-4xl hover:bg-blue-50"
          >
            Cancel
          </button>

          {/* Done button */}
          <button
            type="button"
            onClick={() => {
              onSave(templateIds);
              onClose();
            }}
            className="px-4 py-2 text-sm text-white border rounded-4xl bg-[#0077b6] border-[#0077b6] hover:bg-[#005f8a] hover:cursor-pointer"
          >
            Done
          </button>
        </div>

      </div> 

    </div> 

  ); 

}; 

export default MappingModal;
