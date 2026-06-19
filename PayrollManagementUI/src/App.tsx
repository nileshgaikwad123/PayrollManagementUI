import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./Pages/Dashboard/Home";
import Dashboard from "./Pages/Dashboard/Dashboard";
import Login from "./Pages/Auth/Login";
import NotFoundPage from "./Pages/Error/NotFoundPage";
import ErrorPage from "./Pages/Error/ErrorPage";
import ForgotPassword from "./Pages/Auth/ForgotPassword";
import EmployeeMaster from "./Pages/User/EmployeeMaster";
import AttendanceManagement from "./Pages/AttendanceManagement/AttendanceManagement";
import LeaveManagement from "./Pages/LeaveManagement/LeaveManagement";
import SalaryStructure from "./Pages/SalaryStructure/SalaryStructure";
import PayrollProcessing from "./Pages/PayrollProcessing/PayrollProcessing";
import TaxAndCompliance from "./Pages/TaxAndCompliance/TaxAndCompliance";
import Payslips from "./Pages/Payslips/Payslips";
import LoansAndAdvances from "./Pages/LoansAndAdvances/LoansAndAdvances";
import ExpenseClaims from "./Pages/Expense/ExpenseClaims";
import BonusAndOvertime from "./Pages/BonusAndOvertime/BonusAndOvertime";
import Records from "./Pages/Records/Records";
import Reports from "./Pages/Reports/Reports";
import MultiLocation from "./Pages/Location/MultiLocation";
import ProtectedRoute from "./Pages/Auth/ProtectedRoute";
import ResetPassword from "./Pages/Auth/ResetPassword";
import Role from "./Pages/Masters/Role/Role";
import Department from "./Pages/Masters/Department/Departments";
import Designation from "./Pages/Masters/Designation/Designation";
import Leavetype from "./Pages/Masters/LeaveType/LeaveTypes";
import Expensetype from "./Pages/Masters/ExpenseType/Expensetype";
import LeavePolicies from "./Pages/Masters/LeavePolicy/LeavePolicies";
import LeaveAllocation from "./Pages/Masters/LeaveAllocation/LeaveAllocation";
import LeaveManagementPage from "./Pages/Masters/LeaveAllocation/LeaveManagementPage";
import AccessControlManagement from "./Pages/Masters/AccessControl/AccessControlManagement";
import SalaryComponentPage from "./Pages/Masters/SalaryComponent/SalaryComponentPage";
import BasicMasters from "./Pages/Masters/BasicMasters/BasicMastersPage";
import LoanMasterPage from "./Pages/Masters/LoanMaster/LoanMasterPage";
import StatutorySettingPage from "./Pages/Masters/TaxAndCompliance/StatutorySetting";
import ProfessionalTaxSlabPage from "./Pages/Masters/TaxAndCompliance/ProfessionalTaxSlab";
import OutdoorDuty from "./Pages/OutdoorDuty/OutdoorDuty";
import AdvancePage from "./Pages/Advance/AdvancePage";
import LeaveAdmin from "./Pages/Masters/LeaveAdmin/LeaveAdmin";
import Holiday from "./Pages/Masters/Holiday/HolidayPage";
import CompanyProfile from "./Pages/Masters/CompanyProfile/CompanyProfilePage";
import TaxDeclarationPage from "./Pages/TaxCompliance/TaxDeclarationPage";
import SalarySettingPage from "./Pages/Masters/SalarySetting/SalarySettingPage";
import Form16Page from "./Pages/Form16/Form16Page";
import TaxSlabManagement from "./Pages/Masters/TaxSlabs/TaxSlabManagement";
import LeaveEncashmentPage from "./Pages/LeaveEncashment/LeaveEncashmentPage";
import GratuityPage from "./Pages/Gratuity/GratuityPage";
import FnFManager from "./Pages/FnF/FnFManager";
import LevelMaster from "./Pages/Hierarchy/LevelMaster";




const App: React.FC = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      ),
      errorElement: <ErrorPage />,
      children: [
        { path: "", element: <Home /> },
        { path: "level-master", element: <LevelMaster /> },
        { path: "employees", element: <EmployeeMaster /> },
        { path: "attendance", element: <AttendanceManagement /> },
        { path: "leave", element: <LeaveManagement /> },
        { path: "role", element: <Role /> },
        { path: "access-control", element: <AccessControlManagement /> },
        { path: "department", element: <Department /> },
        { path: "designation", element: <Designation /> },
        { path: "leavetype", element: <Leavetype /> },
        { path: "expenseyype", element: <Expensetype /> },
        { path: "salary-structure", element: <SalaryStructure /> },
        { path: "payroll", element: <PayrollProcessing /> },
        { path: "tax-compliance", element: <TaxAndCompliance /> },
        { path: "payslips", element: <Payslips /> },
        { path: "loans", element: <LoansAndAdvances /> },
        { path: "expenses", element: <ExpenseClaims /> },
        { path: "bonuses", element: <BonusAndOvertime /> },
        { path: "records", element: <Records /> },
        { path: "reports", element: <Reports /> },
        { path: "locations", element: <MultiLocation /> },
        { path: "leavepolicy", element: <LeavePolicies /> },
        { path: "leaveallocation", element: <LeaveAllocation /> },
        { path: "leave-admin", element: <LeaveAdmin /> },
        { path: "leavemasters", element: <LeaveManagementPage /> },
        { path: "outdoor", element: <OutdoorDuty /> },
        { path: "basimasters", element: <BasicMasters /> },
        { path: "loanmasters", element: <LoanMasterPage /> },

        { path: "salarycomponent", element: <SalaryComponentPage /> },
         { path: "holiday", element: <Holiday/> },
        { path: "companyprofile", element: <CompanyProfile/>},
         { path: "salarysetting", element: <SalarySettingPage/>},
        { path: "basimasters", element: <BasicMasters /> },
        { path: "statutory-settings", element: <StatutorySettingPage /> },
        {
          path: "professional-tax-slabs",
          element: <ProfessionalTaxSlabPage />,
        },
         {
          path: "advance-managements",
          element: <AdvancePage />,
        },
         {
          path: "investment-declaration",
          element: <TaxDeclarationPage />
        },
        { path: "leave-encashment", element: <LeaveEncashmentPage /> },
         { path: "gratuity", element: <GratuityPage /> },
          { path: "fnf", element: <FnFManager /> },
         { path: "form-16", element: <Form16Page /> },
         {path: "tax-slabs", element: <TaxSlabManagement />},
        
      ],
    },
    {
      path: "/login",
      element: <Login />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/forgot-password",
      element: <ForgotPassword />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/reset-password",
      element: <ResetPassword />,
      errorElement: <ErrorPage />,
    },
    {
      path: "*",
      element: <NotFoundPage />,
    },
  ]);

  return (
    <RouterProvider router={router} />
  );
};

export default App;
