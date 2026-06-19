import {
  Home,
  Users,
  Clock,
  CalendarCheck,
  DollarSign,
  CreditCard,
  FileText,
  Building,
  TrendingUp,
  Settings,
  Briefcase,
  ClipboardList,
  BarChart3,
  Database,
  ChevronDown,
  UserCog,
  CalendarDays,
  Wallet,
  ShieldCheck,
  ReceiptText,
  Landmark,
  Gavel,
  Route,
  CalendarCog,
  Award,
  
} from "lucide-react";
import Ncs_Logo from "../assets/Ncs_Logo.png";
import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useState, type JSX } from "react";
import { usePermissions } from "../hooks/usePermissions";

// const mainMenuLinks = [
//   { icon: <Home />, label: "Dashboard", to: "/", formName: "Dashboard" },
//   {
//     icon: <Users />,
//     label: "Employee Master",
//     to: "/employees",
//     formName: "Employee",
//   },
//   {
//     icon: <Clock />,
//     label: "Attendance",
//     to: "/attendance",
//     formName: "Attendance",
//   },
//   {
//     icon: <CalendarCheck />,
//     label: "Leave Management",
//     to: "/leave",
//     formName: "LeaveManagement",
//   },
//   {
//     icon: <Route />,
//     label: "Out Door Duty",
//     to: "/outdoor",
//     formName: "OutDoorDuty",
//   },
// ];

const mainMenuLinks = [
  { icon: <Home />, label: "Dashboard", to: "/", formName: "Dashboard", color: "text-sky-500" },
  { icon: <Building />, label: "Hierarchy", to: "/level-master", formName: "LevelMaster", color: "text-purple-500" },
  { icon: <Users />, label: "Employee Master", to: "/employees", formName: "Employee", color: "text-orange-500" },
  { icon: <Clock />, label: "Attendance", to: "/attendance", formName: "Attendance", color: "text-amber-500" },
  { icon: <CalendarCheck />, label: "Leave Management", to: "/leave", formName: "LeaveManagement", color: "text-violet-500" },
  { icon: <Route />, label: "Out Door Duty", to: "/outdoor", formName: "OutDoorDuty", color: "text-rose-500" },
];


// const masterMenu = {
//   icon: <Database />,
//   label: "Master",
//    color: "text-slate-500",
//   subMenu: [
//     {
//       icon: <ShieldCheck size={18} />,
//       label: "Access Control",
//       to: "/access-control",
//       formName: "AccessControl",
//     },
//     {
//       icon: <UserCog size={18} />,
//       label: "Basic Masters",
//       to: "/basimasters",
//       formName: "BasicMasters",
//     },

//     {
//       icon: <CalendarDays size={18} />,
//       label: "Leave Masters",
//       to: "/leavemasters",
//       formName: "LeaveMasters",
//     },
//     {
//       icon: <CalendarCog size={18} />,
//       label: "Leave Admin",
//       to: "/leave-admin",
//       formName: "LeaveAdmin", 
//     },
//     {
//       icon: <Wallet size={18} />,
//       label: "Expense Type",
//       to: "/expenseyype",
//       formName: "ExpenseType",
//     },
//      {
//       icon: <Landmark  size={18} />,
//       label: "Loan Type",
//       to: "/loanmasters",
//       formName: "LoanTypeMaster",
//     },
    
     
//     {
//       icon: <Wallet size={18} />,
//       label: "Salary Component",
//       to: "/salarycomponent",
//       formName: "SalaryComponent",
//     },
//     {
//       icon: <Landmark size={18} />,
//       label: "Statutory Settings",
//       to: "/statutory-settings",
//       formName: "StatutorySettings", 
//     },
//     {
//       icon: <Gavel size={18} />,
//       label: "Professional Tax Slabs",
//       to: "/professional-tax-slabs",
//       formName: "ProfessionalTaxSlabs", 
//     },
//       {
//       icon: <CalendarDays size={18} />,
//       label: "Holiday",
//       to: "/holiday",
//       formName: "Holidays", 
//     },
//      {
//       icon: <FileText  size={18} />,
//       label: "CompanyProfile",
//       to: "/companyprofile",
//       formName: "CompanyProfiles", 
//     },
//      {
//       icon: <FileText  size={18} />,
//       label: "SalarySetting",
//       to: "/salarysetting",
//       formName: "SalarySettings", 
//     },
//      {
//       icon: <Landmark size={18} />,
//       label: "Income Tax Slabs",
//       to: "/tax-slabs",
//       formName: "TaxSlabs", 
//     },
//   ],
// };
const masterMenu = {
  icon: <Database />,
  label: "Master",
  color: "text-slate-500", // Color for the main "Master" icon
  subMenu: [
    {
      icon: <ShieldCheck size={18} />,
      label: "Access Control",
      to: "/access-control",
      formName: "AccessControl",
      color: "text-red-500",
    },
    {
      icon: <UserCog size={18} />,
      label: "Basic Masters",
      to: "/basimasters",
      formName: "BasicMasters",
      color: "text-blue-500",
    },
    {
      icon: <CalendarDays size={18} />,
      label: "Leave Masters",
      to: "/leavemasters",
      formName: "LeaveMasters",
      color: "text-teal-500",
    },
    {
      icon: <CalendarCog size={18} />,
      label: "Leave Admin",
      to: "/leave-admin",
      formName: "LeaveAdmin",
      color: "text-cyan-500",
    },
    {
      icon: <Wallet size={18} />,
      label: "Expense Type",
      to: "/expenseyype",
      formName: "ExpenseType",
      color: "text-green-500",
    },
    {
      icon: <Landmark size={18} />,
      label: "Loan Type",
      to: "/loanmasters",
      formName: "LoanTypeMaster",
      color: "text-indigo-500",
    },
    {
      icon: <Wallet size={18} />,
      label: "Salary Component",
      to: "/salarycomponent",
      formName: "SalaryComponent",
      color: "text-lime-500",
    },
    {
      icon: <Landmark size={18} />,
      label: "Statutory Settings",
      to: "/statutory-settings",
      formName: "StatutorySettings",
      color: "text-purple-500",
    },
    {
      icon: <Gavel size={18} />,
      label: "Professional Tax Slabs",
      to: "/professional-tax-slabs",
      formName: "ProfessionalTaxSlabs",
      color: "text-gray-600",
    },
    {
      icon: <CalendarDays size={18} />,
      label: "Holiday",
      to: "/holiday",
      formName: "Holidays",
      color: "text-pink-500",
    },
    {
      icon: <FileText size={18} />,
      label: "CompanyProfile",
      to: "/companyprofile",
      formName: "CompanyProfiles",
      color: "text-orange-500",
    },
    {
      icon: <FileText size={18} />,
      label: "SalarySetting",
      to: "/salarysetting",
      formName: "SalarySettings",
      color: "text-amber-600",
    },
    {
      icon: <Landmark size={18} />,
      label: "Income Tax Slabs",
      to: "/tax-slabs",
      formName: "TaxSlabs",
      color: "text-violet-600",
    },
  ],
};


// const payrollLinks = [
//   {
//     icon: <DollarSign />,
//     label: "Salary Structure",
//     to: "/salary-structure",
//     formName: "SalaryStructure",
//   },
//   {
//     icon: <CreditCard />,
//     label: "Payroll Processing",
//     to: "/payroll",
//     formName: "Payroll",
//   },
//     {
//     icon: <ShieldCheck />, 
//     label: "Investment Declaration",
//     to: "/investment-declaration",
//     formName: "InvestmentDeclaration", 
//   },
//   {
//     icon: <FileText />,
//     label: "Tax & Compliance",
//     to: "/tax-compliance",
//     formName: "TaxCompliance",
//   },
//   {
//     icon: <FileText />,
//     label: "Payslips",
//     to: "/payslips",
//     formName: "Payslips",
//   },
//     {
//     icon: <ReceiptText />, 
//     label: "Form 16",
//     to: "/form-16",
//     formName: "Form16", 
//   },
//   {
//     icon: <CreditCard />,
//     label: "Bank Transfers",
//     to: "/bank-transfers",
//     formName: "BankTransfers",
//   },
// ];

// const managementLinks = [
//   // {
//   //   icon: <Briefcase />,
//   //   label: "Loans & Advances",
//   //   to: "/loans",
//   //   formName: "LoansAndAdvances",
//   // },
//   {
//     icon: <Briefcase />,
//     label: "Advances",
//     to: "/advance-managements",
//     formName: "Advances",
//   },
  
//   {
//     icon: <ClipboardList />,
//     label: "Expense Claims",
//     to: "/expenses",
//     formName: "ExpenseClaims",
//   },
//   {
//     icon: <TrendingUp />,
//     label: "Bonus & Overtime",
//     to: "/bonuses",
//     formName: "BonusAndOvertime",
//   },
//   { icon: <FileText />, label: "Records", to: "/records", formName: "Records" },
// ];

// const reportsAdminLinks = [
//   {
//     icon: <BarChart3 />,
//     label: "Reports",
//     to: "/reports",
//     formName: "Reports",
//   },
//   {
//     icon: <FileText />,
//     label: "Audit Logs",
//     to: "/audit-logs",
//     formName: "AuditLogs",
//   },
//   {
//     icon: <Building />,
//     label: "Multi-location",
//     to: "/locations",
//     formName: "MultiLocation",
//   },
// ];



const payrollLinks = [
  {
    icon: <DollarSign />,
    label: "Salary Structure",
    to: "/salary-structure",
    formName: "SalaryStructure",
    color: "text-green-500",
  },
  {
    icon: <CreditCard />,
    label: "Payroll Processing",
    to: "/payroll",
    formName: "Payroll",
    color: "text-blue-500",
  },
   { 
    icon: <Wallet />,
    label: "Leave Encashment",
    to: "/leave-encashment",
    formName: "LeaveEncashment",
    color: "text-teal-500",
  },
    {
    icon: <Award />, 
    label: "Gratuity",
    to: "/gratuity",
    formName: "Gratuity",
    color: "text-orange-500",
  },
  {
    icon: <ShieldCheck />,
    label: "Investment Declaration",
    to: "/investment-declaration",
    formName: "InvestmentDeclaration",
    color: "text-red-500",
  },
  {
    icon: <FileText />,
    label: "Tax & Compliance",
    to: "/tax-compliance",
    formName: "TaxCompliance",
    color: "text-indigo-500",
  },
  {
    icon: <FileText />,
    label: "Payslips",
    to: "/payslips",
    formName: "Payslips",
    color: "text-gray-500",
  },
  {
    icon: <ReceiptText />,
    label: "Form 16",
    to: "/form-16",
    formName: "Form16",
    color: "text-purple-500",
  },
  {
    icon: <CreditCard />,
    label: "Bank Transfers",
    to: "/bank-transfers",
    formName: "BankTransfers",
    color: "text-sky-500",
  },
];

const managementLinks = [
  {
    icon: <Briefcase />,
    label: "Advances",
    to: "/advance-managements",
    formName: "Advances",
    color: "text-amber-600",
  },
  {
    icon: <ClipboardList />,
    label: "Expense Claims",
    to: "/expenses",
    formName: "ExpenseClaims",
    color: "text-cyan-500",
  },
  {
    icon: <TrendingUp />,
    label: "Bonus",
    to: "/bonuses",
    formName: "BonusAndOvertime",
    color: "text-lime-500",
  },
    {
    icon: <Users />,
    label: "Exit Management",
    to: "/fnf",
    formName: "FnFManager", 
    color: "text-red-500",
  },
  { 
    icon: <FileText />, 
    label: "Records", 
    to: "/records", 
    formName: "Records", 
    color: "text-rose-500" 
  },
];

const reportsAdminLinks = [
  {
    icon: <BarChart3 />,
    label: "Reports",
    to: "/reports",
    formName: "Reports",
    color: "text-fuchsia-500",
  },
  {
    icon: <FileText />,
    label: "Audit Logs",
    to: "/audit-logs",
    formName: "AuditLogs",
    color: "text-slate-500",
  },
  {
    icon: <Building />,
    label: "Multi-location",
    to: "/locations",
    formName: "MultiLocation",
    color: "text-yellow-500",
  },
];
interface SubMenuItem {
  label: string;
  to: string;
  icon: JSX.Element;
  color?: string;
}

interface SidebarProps {
  isOpen: boolean;
}

interface SidebarItemProps {
  icon: JSX.Element;
  label: string;
  isOpen: boolean;
  to?: string;
  subMenu?: SubMenuItem[];
  color?: string;
}

const Sidebar = ({ isOpen }: SidebarProps) => {
  const { hasPermission } = usePermissions();

  const visibleMainMenuLinks = mainMenuLinks.filter(
    (link) => !link.formName || hasPermission(link.formName, "CanView")
  );

  const visiblePayrollLinks = payrollLinks.filter(
    (link) => !link.formName || hasPermission(link.formName, "CanView")
  );

  const visibleManagementLinks = managementLinks.filter(
    (link) => !link.formName || hasPermission(link.formName, "CanView")
  );

  const visibleReportsAdminLinks = reportsAdminLinks.filter(
    (link) => !link.formName || hasPermission(link.formName, "CanView")
  );

  // Filter the nested "Master" menu
  const visibleMasterSubMenu = masterMenu.subMenu.filter(
    (subLink) => !subLink.formName || hasPermission(subLink.formName, "CanView")
  );
  const visibleMasterMenu = { ...masterMenu, subMenu: visibleMasterSubMenu };

  return (
    // <div
    //   className={`${
    //     isOpen ? "w-64" : "w-20"
    //   } h-screen bg-white border-r border-gray-200 flex flex-col shadow-sm transition-all duration-300`}
    // >

// <div
//   className={`${
//     isOpen ? "w-64" : "w-20"
//   } h-screen bg-[#34495e] text-white flex flex-col transition-all duration-300`}
// >

<div
  className={`${
    isOpen ? "w-64" : "w-20"
  } h-screen bg-white border-3 border-[#2eacb3] flex flex-col  transition-all duration-300`}
>



      {/* Logo Section */}
      {/* <div className="flex items-center gap-2 p-4 border-b border-gray-200 h-16 shrink-0">
        <img src={Ncs_Logo} alt="PayrollPro Logo" className="h-10 w-10" />
        {isOpen && (
          <div>
            <p className="font-semibold text-gray-800">Payroll</p>
            <p className="text-xs text-gray-500 -mt-1">Multi-Plant System</p>
          </div>
        )}
      </div> */}

      {/* <div className="flex items-center gap-2 p-4 border-b border-white/20 h-16 shrink-0">
  <img src={Ncs_Logo} alt="PayrollPro Logo" className="h-10 w-10" />
  {isOpen && (
    <div>
      <p className="font-semibold text-white">Payroll</p>
      <p className="text-xs text-gray-300 -mt-1">Multi-Plant System</p>
    </div>
  )}
</div> */}

<div className="flex items-center gap-2 p-4 border-b border-b-[#2eacb3] h-15 shrink-0">
  <img src={Ncs_Logo} alt="PayrollPro Logo" className="h-10 w-15" />
  {isOpen && (
    <div>
      <p className="font-semibold text-gray-800">Payroll</p>
      <p className="text-xs text-gray-500 -mt-1">Multi-Plant System</p>
    </div>
  )}
</div>

      {/* Scrollable Menu */}
      <div className="flex-1 overflow-y-auto ">
        {visibleMainMenuLinks.length > 0 && (
          <Section title="Main Menu" isOpen={isOpen}>
            {visibleMainMenuLinks.map((link) => (
              <SidebarItem key={link.label} {...link} isOpen={isOpen} />
            ))}
          </Section>
        )}
        {visibleMasterMenu.subMenu.length > 0 && (
          <Section title="Configuration" isOpen={isOpen}>
            <SidebarItem {...visibleMasterMenu} isOpen={isOpen} />
          </Section>
        )}
        {visiblePayrollLinks.length > 0 && (
          <Section title="Payroll" isOpen={isOpen}>
            {visiblePayrollLinks.map((link) => (
              <SidebarItem key={link.label} {...link} isOpen={isOpen} />
            ))}
          </Section>
        )}
        {visibleManagementLinks.length > 0 && (
          <Section title="Management" isOpen={isOpen}>
            {visibleManagementLinks.map((link) => (
              <SidebarItem key={link.label} {...link} isOpen={isOpen} />
            ))}
          </Section>
        )}
        {visibleReportsAdminLinks.length > 0 && (
          <Section title="Reports & Admin" isOpen={isOpen}>
            {visibleReportsAdminLinks.map((link) => (
              <SidebarItem key={link.label} {...link} isOpen={isOpen} />
            ))}
          </Section>
        )}
      </div>

      {/* Bottom Settings */}
      <div className="p-2 border-t border-gray-200 shrink-0">
        <SidebarItem
          icon={<Settings />}
          label="Settings"
          to="/settings"
          isOpen={isOpen}
        />
      </div>
    </div>
  );
};

const Section = ({
  title,
  children,
  isOpen,
}: {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
}) => (
  <div className="mt-3">
    {/* {isOpen && (
      <p className="text-xs font-semibold text-gray-500 px-4 mb-2 uppercase tracking-wider">
        {title}
      </p>
    )} */}

    {isOpen && (
  // <p className="text-xs font-semibold text-gray-400 px-4 mb-2 uppercase tracking-wider">
  //   {title}
  // </p>
  <p className="text-xs font-semibold text-gray-500 px-4 mb-2 uppercase tracking-wider">
  {title}
</p>
)}


    <ul className="space-y-1">{children}</ul>
  </div>
);

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  isOpen,
  to,
  subMenu,
   color,
}) => {
  const location = useLocation();
  const isParentActive = subMenu
    ? subMenu.some((item) => location.pathname.startsWith(item.to))
    : false;

  const [isSubMenuOpen, setIsSubMenuOpen] = useState(isParentActive);

  useEffect(() => {
    if (isParentActive) {
      setIsSubMenuOpen(true);
    }
  }, [isParentActive, location.pathname]);

  if (subMenu) {
    const scrollableClass =
      subMenu.length > 3 ? "max-h-34 overflow-y-auto pr-2" : "";
    return (
      <li>
        {/* <button
          onClick={() => setIsSubMenuOpen(!isSubMenuOpen)}
          className={`w-full flex items-center justify-between gap-3 px-4 py-2 rounded-md transition ${
            isParentActive
              ? "bg-blue-50 text-blue-600"
              : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
          }`}
        > */}
{/* <button
  onClick={() => setIsSubMenuOpen(!isSubMenuOpen)}
  className={`w-full flex items-center justify-between gap-3 px-4 py-2 transition ${
    isParentActive
      ? "bg-white/5 text-white"
      : "text-gray-300 hover:bg-white/10 hover:text-white"
  }`}
> */}

<button
  onClick={() => setIsSubMenuOpen(!isSubMenuOpen)}
  className={`w-full flex items-center justify-between gap-3 px-4 py-2 rounded-md transition ${
    isParentActive
      ? "bg-blue-50 text-blue-600"
      : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
  }`}
>


          <div className="flex items-center gap-3">
            {/* <span className="text-blue-600">{icon}</span> */}
            <span className={color}>{icon}</span>

            {isOpen && <span className="text-sm font-medium">{label}</span>}
          </div>
          {isOpen && (
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                isSubMenuOpen ? "rotate-180" : ""
              }`}
            />
          )}
        </button>

        {isSubMenuOpen && isOpen && (
          <ul className={`pl-8 pt-1 space-y-1 ${scrollableClass}`}>
            {subMenu.map((item) => (
              <li key={item.label}>
                {/* <NavLink
                  to={item.to}
                  className={({ isActive: isChildActive }) =>
                    `w-full flex items-center gap-3 pl-2 pr-2 py-1.5 rounded-md transition text-sm ${
                      isChildActive
                        ? "text-blue-600 font-semibold"
                        : "text-gray-600 hover:text-blue-600"
                    }`
                  }
                > */}
{/* 
                <NavLink
  to={item.to}
  className={({ isActive: isChildActive }) =>
    `w-full flex items-center gap-3 pl-2 pr-2 py-1.5 rounded-md transition text-sm ${
      isChildActive
        ? "text-[#1abc9c] font-semibold" // Active child: teal text
        : "text-gray-400 hover:text-white"
    }`
  }
> */}

<NavLink
  to={item.to}
  className={({ isActive: isChildActive }) =>
    `w-full flex items-center gap-3 pl-2 pr-2 py-1.5 rounded-md transition text-sm ${
       isChildActive  ? "bg-[#2eacb3] text-white" // Your active color
        : "text-gray-700 hover:bg-[#2eacb3] hover:text-white"
    }`



    
  }
>
                  {({ }) => (
                    <>
<span className={item.color}>
  {item.icon}
</span>
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li>
      {/* <NavLink
        to={to!}
        end={to === "/"}
        className={({ isActive }) =>
          `w-full flex items-center gap-3 px-4 py-2 rounded-md transition ${
            isActive
              ? "bg-blue-50 text-blue-600"
              : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
          }`
        }
      >
        <span className="text-blue-600">{icon}</span>
        {isOpen && <span className="text-sm font-medium">{label}</span>}
      </NavLink> */}

      {/* <NavLink
  to={to!}
  end={to === "/"}
  className={({ isActive }) =>
    `w-full flex items-center gap-3 px-4 py-2 transition ${
      isActive
        ? "bg-[#1abc9c] text-white" // Active state: teal background
        : "text-gray-300 hover:bg-white/10 hover:text-white"
    }`
  }
> */}
<NavLink
  to={to!}
  end={to === "/"}
  className={({ isActive }) =>
    `w-full flex items-center gap-3 px-4 py-2  transition ${
      isActive
        ? "bg-[#2eacb3] text-white" // Your active color
        : "text-gray-700 hover:bg-[#2eacb3] hover:text-white"
    }`
  }
>

  {/* <span className="text-blue-600">{icon}</span> */}
<span className={color}>{icon}</span>
  {isOpen && <span className="text-sm font-medium">{label}</span>}
</NavLink>
    </li>
  );
};

export default Sidebar;
