import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Users,
  UserCheck,
  UserX,
  MapPin,
  Search,
  ChevronDown,
  Upload,
  Eye,
  FileEdit,
  Filter,
  Trash2,
  RefreshCw,
} from "lucide-react";
import AddEmployeeModal from "./AddEmployeeModal";
import {
  deleteEmployee,
  getAllEmployees,
  type Employee,
} from "./Services/EmployeeService";
import { toast } from "sonner";
import EditEmployeeModal from "./EditEmployeeModal";
import ConfirmationModal from "../../Components/Common/ConfirmationModal";
import ViewEmployeeModal from "./ViewEmployeeModal";
import { exportToExcel, type ExcelExportData } from "../../Utils/exportToExcel";
import { usePermissions } from "../../hooks/usePermissions";
import Pagination from "../../Components/Common/Pagination";

// interface StatCardProps {
//   title: string;
//   value: string | number;
//   icon: React.ReactNode;
//   iconBgColor: string;
// }

// const StatCard: React.FC<StatCardProps> = ({
//   title,
//   value,
//   icon,
//   iconBgColor,
// }) => (
//   <div className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-between">
//     <div>
//       <p className="text-sm text-gray-500">{title}</p>
//       <p className="text-2xl font-bold text-gray-800">{value}</p>
//     </div>
//     <div className={`p-3 rounded-full ${iconBgColor}`}>{icon}</div>
//   </div>
// );

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  bgColor,
}) => (
  <div className={`${bgColor} p-5 rounded-xl text-white flex items-center justify-between transition-all duration-300 transform hover:scale-105 hover:shadow-lg`}>
    <div>
      <p className="text-4xl font-bold">{value}</p>
      <p className="text-sm mt-1 opacity-90">{title}</p>
    </div>
    <div className="bg-white/20 p-3 rounded-full">
      {icon}
    </div>
  </div>
);

const EmployeeMaster: React.FC = () => {
  const { hasPermission } = usePermissions();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlant, setSelectedPlant] = useState("All");
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAllEmployees();
      setEmployees(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred while fetching employees.");
      }
      toast.error("Failed to fetch employees.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const formatFullName = (
    firstName: string,
    middleName: string | undefined | null,
    lastName: string
  ) => {
    return [firstName, middleName, lastName]
      .filter((part) => part && part !== "null" && part.trim() !== "")
      .join(" ");
  };

  const stats = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((employee) => employee.isActive).length;
    const inactive = total - active;
    const plants = new Set(
      employees
        .map((employee) => employee.workLocationName)
        .filter(Boolean)
        .map((name) => name.trim().toLowerCase())
    ).size;

    return { total, active, inactive, plants };
  }, [employees]);

  const uniquePlants = useMemo(() => {
    const plants = new Set(
      employees
        .map((e) => e.workLocationName)
        .filter(Boolean)
        .map((name) => name.trim())
    );
    return ["All", ...Array.from(plants)];
  }, [employees]);

  const uniqueDepartments = useMemo(() => {
    const departments = new Set(
      employees
        .map((e) => e.departmentName)
        .filter(Boolean)
        .map((name) => name.trim())
    );
    return ["All", ...Array.from(departments)];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees
      .filter((employee) => {
        const searchLower = searchQuery.toLowerCase();
        const fullName = formatFullName(
          employee.firstName,
          employee.middleName,
          employee.lastName
        ).toLowerCase();
        const employeeCode = employee.employeeCode.toLowerCase();
        return (
          fullName.includes(searchLower) || employeeCode.includes(searchLower)
        );
      })
      .filter((employee) => {
        return (
          selectedPlant === "All" || employee.workLocationName === selectedPlant
        );
      })
      .filter((employee) => {
        return (
          selectedDepartment === "All" ||
          employee.departmentName === selectedDepartment
        );
      });
  }, [employees, searchQuery, selectedPlant, selectedDepartment]);

  const startIndex = (currentPage - 1) * rowsPerPage;

  const paginatedEmployees = useMemo(() => {
    return filteredEmployees.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredEmployees, startIndex, rowsPerPage]);

  const handleEditClick = (employeeId: number) => {
    setSelectedEmployeeId(employeeId);
    setIsEditModalOpen(true);
  };

  const handleViewClick = (employeeId: number) => {
    setSelectedEmployeeId(employeeId);
    setIsViewModalOpen(true);
  };

   const handleDeleteRequest = (id: number, employee: Employee) => {
      const fullName = formatFullName(
        employee.firstName,
        employee.middleName,
        employee.lastName
      );
      setEmployeeToDelete({ id, name: fullName });
      setIsConfirmModalOpen(true);
    };

  const handleConfirmDelete = async () => {
    if (!employeeToDelete) return;

    try {
      await deleteEmployee(employeeToDelete.id);
      toast.success(
        `Employee ${employeeToDelete.name} has been deleted successfully.`
      );
      fetchEmployees();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to delete employee.";
      toast.error(message);
    } finally {
      setEmployeeToDelete(null);
    }
  };

  const handleExportClick = () => {
    if (filteredEmployees.length === 0) {
      toast.warning("There is no data to export.");
      return;
    }

    const dataToExport: ExcelExportData[] = filteredEmployees.map((emp) => ({
      "Employee Code": emp.employeeCode,
      "First Name": emp.firstName,
      "Middle Name": (emp.middleName && emp.middleName !== "null") ? emp.middleName : "",
      "Last Name": emp.lastName,
      "Email Address": emp.emailAddress,
      "Mobile Number": emp.mobileNumber,
      Department: emp.departmentName,
      Designation: emp.designationName,
      "Work Location": emp.workLocationName,
      Status: emp.isActive ? "Active" : "Inactive",
    }));

    const timestamp = new Date().toISOString().slice(0, 10); // e.g., "2023-11-20"
    exportToExcel(dataToExport, `Employee_List_${timestamp}`, "Employees");
  };

  return (
    <>
      <div className="p-4 md:p-4 bg-gray-50 min-h-full">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Master
            </h1>
            <p className="text-gray-600 mt-1">
              Manage employee information across all plants
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchEmployees()}
              disabled={isLoading}
              className="flex items-center gap-2 bg-white text-gray-700 font-semibold px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
            {hasPermission("Employee", "CanAdd") && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-[#2eacb3] text-white font-semibold px-4 py-2 rounded-lg hover:bg-teal-800 transition-colors"
              >
                <Plus size={18} />
                Add Employee
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard
            title="Total Employees"
            value={stats.total}
            icon={<Users size={20} className="text-blue-600" />}
            iconBgColor="bg-blue-100"
          />
          <StatCard
            title="Active"
            value={stats.active}
            icon={<UserCheck size={20} className="text-green-600" />}
            iconBgColor="bg-green-100"
          />
          <StatCard
            title="Inactive"
            value={stats.inactive}
            icon={<UserX size={20} className="text-red-600" />}
            iconBgColor="bg-red-100"
          />
          <StatCard
            title="Plants"
            value={stats.plants}
            icon={<MapPin size={20} className="text-purple-600" />}
            iconBgColor="bg-purple-100"
          />
        </div> */}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard
            title="Total Employees"
            value={stats.total}
            bgColor="bg-[#2eacb3]"
            icon={<Users size={20} className="text-blue-600" />}
          />
          <StatCard
            title="Active"
            value={stats.active}
            bgColor="bg-[#f7c343]"
            icon={<UserCheck size={20} className="text-green-600" />}
          />
          <StatCard
            title="Inactive"
            value={stats.inactive}
            bgColor="bg-[#386487]"
            icon={<UserX size={20} className="text-red-600" />}
          />
          <StatCard
            title="Plants"
            value={stats.plants}
            bgColor="bg-[#87b6a7]"
            icon={<MapPin size={20} className="text-purple-600" />}
          />
        </div>

        {/* Employee Directory */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Employee Directory
          </h2>

          {/* --- UPDATED FILTERS AND ACTIONS BAR --- */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
            {/* Search Input */}
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or employee ID..."
                className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filters & Export */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Plant Filter Dropdown */}
              <div className="relative">
                <Filter
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <select
                  className="pl-9 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white cursor-pointer hover:bg-gray-50 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedPlant}
                  onChange={(e) => setSelectedPlant(e.target.value)}
                >
                  {uniquePlants.map((plant) => (
                    <option key={plant} value={plant}>
                      {plant === "All" ? "All Plants" : plant}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                />
              </div>

              {/* Department Filter Dropdown */}
              <div className="relative">
                <select
                  className="pl-3 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white cursor-pointer hover:bg-gray-50 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                >
                  {uniqueDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept === "All" ? "All Departments" : dept}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                />
              </div>

              {/* Export Button */}
              <button
                onClick={handleExportClick}
                className="flex items-center gap-2 border border-gray-300 px-3 py-2.5 rounded-lg text-sm text-gray-700 bg-white hover:bg-blue-100"
              >
                <Upload size={16} />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Employee Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Employee ID
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Department
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Designation
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Plant
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4">
                      Loading...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-red-500">
                      {error}
                    </td>
                  </tr>
                ) : paginatedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-500">
                      No employees found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="bg-white border-b hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {employee.employeeCode}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-700">{formatFullName(
                            employee.firstName,
                            employee.middleName,
                            employee.lastName
                          )}</div>
                        <div className="text-xs text-gray-500">
                          {employee.emailAddress}
                        </div>
                      </td>
                      <td className="px-6 py-4">{employee.departmentName}</td>
                      <td className="px-6 py-4">{employee.designationName}</td>
                      <td className="px-6 py-4">{employee.workLocationName}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            employee.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {employee.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {hasPermission("Employee", "CanView") && (
                            <button
                              onClick={() => handleViewClick(employee.id)}
                              className="text-blue-500 hover:text-blue-600"
                              title="View Details"
                            >
                              <Eye size={18} />
                            </button>
                          )}
                          {hasPermission("Employee", "CanEdit") && (
                            <button
                              onClick={() => handleEditClick(employee.id)}
                              className="text-green-500 hover:text-green-600"
                              title="Edit Employee"
                            >
                              <FileEdit size={18} />
                            </button>
                          )}
                          {hasPermission("Employee", "CanDelete") && (
                            <button
                              onClick={() =>
                                handleDeleteRequest(employee.id, employee)
                              }
                              className="text-red-500 hover:text-red-600"
                              title="Delete Employee"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {!isLoading && filteredEmployees.length > 0 && (
            <Pagination
              totalItems={filteredEmployees.length}
              rowsPerPage={rowsPerPage}
              setRowsPerPage={setRowsPerPage}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
          )}
        </div>
      </div>
      <AddEmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchEmployees}
      />
      <EditEmployeeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={fetchEmployees}
        employeeId={selectedEmployeeId}
      />
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Employee"
        message={`Are you sure you want to permanently delete ${employeeToDelete?.name}? This action will mark the employee and all their associated data as inactive and cannot be undone.`}
        confirmText="Delete"
        confirmButtonVariant="danger"
      />
      <ViewEmployeeModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        employeeId={selectedEmployeeId}
      />
    </>
  );
};

export default EmployeeMaster;
