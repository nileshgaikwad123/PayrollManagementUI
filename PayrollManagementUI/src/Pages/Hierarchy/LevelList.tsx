import React, { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import apiClient from "../../API/apiClient";
import { API_ENDPOINTS } from "../../API/apiConfig";
import AddLevelModal from "./AddLevelModal";

interface Level {
  id: number;
  levelName: string;
  levelOrder: number;
  isActive: boolean;
}

const LevelList: React.FC = () => {
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);

  const fetchLevels = async () => {
    try {
      const res = await apiClient.get(API_ENDPOINTS.Levels);
      setLevels(res.data);
    } catch (error) {
      console.error("Failed to fetch levels", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const handleEdit = (level: Level) => {
    setSelectedLevel(level);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this level?",
    );
    if (!confirmDelete) return;

    try {
      await apiClient.delete(`${API_ENDPOINTS.Levels}/${id}`);
      fetchLevels();
    } catch (error) {
      console.error("Delete failed", error);
      alert("Failed to delete level");
    }
  };

  const handleAddNew = () => {
    setSelectedLevel(null);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Level Master</h2>

        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-[#2eacb3] text-white px-3 py-2 rounded-md text-sm"
        >
          <Plus size={16} />
          Add Level
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-200 rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left text-sm font-semibold">
                Level Name
              </th>
              <th className="p-3 text-left text-sm font-semibold">Order</th>
              <th className="p-3 text-left text-sm font-semibold">Status</th>
              <th className="p-3 text-left text-sm font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : levels.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  No levels found
                </td>
              </tr>
            ) : (
              levels.map((level) => (
                <tr key={level.id} className="border-t">
                  <td className="p-3">{level.levelName}</td>
                  <td className="p-3">{level.levelOrder}</td>
                  <td className="p-3">
                    {level.isActive ? (
                      <span className="text-green-600 font-medium">Active</span>
                    ) : (
                      <span className="text-red-500 font-medium">Inactive</span>
                    )}
                  </td>
                  <td className="p-3 flex gap-3">
                    <button
                      onClick={() => handleEdit(level)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(level.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <AddLevelModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchLevels}
        levelData={selectedLevel}
      />
    </div>
  );
};

export default LevelList;
