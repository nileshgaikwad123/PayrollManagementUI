// src/Features/BasicMasters/EditDesignationModal.tsx
import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateDesignation, type Designation } from "./Services/DesignationService";

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  designation: Designation;
}

const EditDesignationModal: React.FC<EditModalProps> = ({ isOpen, onClose, onSuccess, designation }) => {
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setName(designation.designationName);
  }, [isOpen, designation]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name cannot be empty.");
    setIsSaving(true);
    try {
      await updateDesignation(designation.id, { designationName: name });
      toast.success("Designation updated successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error("Failed to update designation.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-xl font-semibold">Edit Designation</h2>
          <button onClick={onClose}><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Designation Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div className="flex justify-end gap-3 border-t p-4 bg-gray-50">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white border rounded-md">Cancel</button>
            <button type="submit" disabled={isSaving} className="px-4 py-2 text-white bg-[#2eacb3] hover:bg-teal-800 rounded-md flex items-center gap-2">
              {isSaving && <Loader2 className="animate-spin" size={16} />}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDesignationModal;