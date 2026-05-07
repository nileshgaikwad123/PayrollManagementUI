// import React, { useState, useEffect } from 'react';
// import { FileText, Upload, Download, CheckCircle, XCircle, Users, Eye, X, RefreshCw } from 'lucide-react';
// import apiClient from '../../API/apiClient';
// import { API_ENDPOINTS } from '../../API/apiConfig';

// interface PolicyStatus {
//   policyExists: boolean;
//   accepted: boolean;
//   acceptedDate?: string;
// }

// interface AcceptanceStatus {
//   employeeId: number;
//   employeeCode: string;
//   fullName: string;
//   hasAccepted: boolean;
//   acceptedAt: string | null;
// }

// export const PolicyManagement: React.FC<{ userRole: string }> = ({ userRole }) => {
//   const [file, setFile] = useState<File | null>(null);
//   const [uploading, setUploading] = useState(false);
//   const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
//   const [myPolicyStatus, setMyPolicyStatus] = useState<PolicyStatus | null>(null);
//   const [acceptanceStatuses, setAcceptanceStatuses] = useState<AcceptanceStatus[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [showAcceptanceList, setShowAcceptanceList] = useState(false);
  
//   // Modal states
//   const [showPolicyModal, setShowPolicyModal] = useState(false);
//   const [policyPdfUrl, setPolicyPdfUrl] = useState<string | null>(null);
//   const [isAccepting, setIsAccepting] = useState(false);
//   const [modalAcceptedStatus, setModalAcceptedStatus] = useState(false);
//   const [pdfLoading, setPdfLoading] = useState(false);

//   // Normalize role
//   const normalizedRole = userRole?.toLowerCase() || 'employee';
//   const isAdminOrHR = normalizedRole === 'admin' || normalizedRole === 'hr';
//   const isEmployee = normalizedRole === 'employee';

//   // Fetch current policy status for employees
//   const fetchMyPolicyStatus = async () => {
//     try {
//       const response = await apiClient.get(API_ENDPOINTS.MyPolicyStatus);
//       setMyPolicyStatus(response.data);
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching policy status:', error);
//       setMyPolicyStatus({ policyExists: false, accepted: false });
//       return null;
//     }
//   };

//   // Fetch acceptance status for Admin/HR
//   const fetchAcceptanceStatus = async () => {
//     if (!isAdminOrHR) return;
//     try {
//       setLoading(true);
//       const response = await apiClient.get(API_ENDPOINTS.GetAcceptanceStatus);
//       setAcceptanceStatuses(response.data);
//     } catch (error) {
//       console.error('Error fetching acceptance status:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Download/View current policy
//   const fetchPolicyBlob = async (): Promise<Blob | null> => {
//     try {
//       setPdfLoading(true);
//       const response = await apiClient.get(API_ENDPOINTS.GetCurrentOrientationPolicy, {
//         responseType: 'blob'
//       });
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching policy:', error);
//       alert('No active policy found.');
//       return null;
//     } finally {
//       setPdfLoading(false);
//     }
//   };

//   // Download policy for admin/HR
//   const downloadPolicy = async () => {
//     try {
//       const response = await apiClient.get(API_ENDPOINTS.GetCurrentOrientationPolicy, {
//         responseType: 'blob'
//       });
      
//       const url = window.URL.createObjectURL(response.data);
//       const link = document.createElement('a');
//       link.href = url;
//       link.setAttribute('download', 'orientation-policy.pdf');
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       window.URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error('Error downloading policy:', error);
//       alert('No active policy found to download.');
//     }
//   };

//   // Open policy modal for employees
//   const openPolicyModal = async () => {
//     setShowPolicyModal(true);
    
//     // Get latest status before opening modal
//     const latestStatus = await fetchMyPolicyStatus();
//     setModalAcceptedStatus(latestStatus?.accepted || false);
    
//     const blob = await fetchPolicyBlob();
//     if (blob) {
//       const url = URL.createObjectURL(blob);
//       setPolicyPdfUrl(url);
//     }
//   };

//   // Close modal and cleanup
//   const closePolicyModal = () => {
//     if (policyPdfUrl) {
//       URL.revokeObjectURL(policyPdfUrl);
//     }
//     setShowPolicyModal(false);
//     setPolicyPdfUrl(null);
//     setIsAccepting(false);
//   };

//   // Accept policy from modal
//   const acceptPolicyFromModal = async () => {
//     try {
//       setIsAccepting(true);
//       const response = await apiClient.post(API_ENDPOINTS.AcceptOrientationPolicy);
      
//       if (response.status === 200) {
//         // Show success message
//         setUploadMessage({ type: 'success', text: response.data.message || 'Policy accepted successfully!' });
        
//         // Update local states
//         setModalAcceptedStatus(true);
        
//         // Refresh policy status
//         await fetchMyPolicyStatus();
        
//         // Clear message after 3 seconds
//         setTimeout(() => setUploadMessage(null), 3000);
//       }
//     } catch (error: any) {
//       console.error('Error accepting policy:', error);
//       setUploadMessage({ type: 'error', text: error.response?.data || 'Error accepting policy' });
//       setTimeout(() => setUploadMessage(null), 3000);
//     } finally {
//       setIsAccepting(false);
//     }
//   };

//   // Upload policy for Admin/HR
//   const uploadPolicy = async () => {
//     if (!file) {
//       setUploadMessage({ type: 'error', text: 'Please select a PDF file to upload.' });
//       setTimeout(() => setUploadMessage(null), 3000);
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       setUploading(true);
//       const response = await apiClient.post(API_ENDPOINTS.UploadOrientationPolicy, formData, {
//         headers: { 'Content-Type': 'multipart/form-data' }
//       });
      
//       setUploadMessage({ type: 'success', text: response.data.message || 'Policy uploaded successfully!' });
//       setFile(null);
      
//       const fileInput = document.getElementById('policy-file') as HTMLInputElement;
//       if (fileInput) fileInput.value = '';
      
//       setTimeout(() => setUploadMessage(null), 3000);
      
//       // Refresh acceptance status if Admin/HR
//       if (isAdminOrHR) {
//         await fetchAcceptanceStatus();
//       }
//     } catch (error: any) {
//       console.error('Error uploading policy:', error);
//       setUploadMessage({ type: 'error', text: error.response?.data || 'Error uploading policy' });
//       setTimeout(() => setUploadMessage(null), 3000);
//     } finally {
//       setUploading(false);
//     }
//   };

//   // Refresh data based on role
//   const refreshData = async () => {
//     if (isEmployee) {
//       await fetchMyPolicyStatus();
//     } else if (isAdminOrHR) {
//       await fetchAcceptanceStatus();
//     }
//   };

//   useEffect(() => {
//     refreshData();
//   }, [isEmployee, isAdminOrHR]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (policyPdfUrl) {
//         URL.revokeObjectURL(policyPdfUrl);
//       }
//     };
//   }, [policyPdfUrl]);

//   // Show loading state while fetching
//   if (isEmployee && !myPolicyStatus) {
//     return (
//       <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//         <div className="text-center py-8">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
//           <p className="mt-2 text-gray-500">Loading policy...</p>
//         </div>
//       </div>
//     );
//   }

//   // Admin/HR View
//   if (isAdminOrHR) {
//     // Calculate statistics
//     const totalEmployees = acceptanceStatuses.length;
//     const acceptedCount = acceptanceStatuses.filter(s => s.hasAccepted).length;
//     const pendingCount = totalEmployees - acceptedCount;
//     const acceptanceRate = totalEmployees > 0 ? ((acceptedCount / totalEmployees) * 100).toFixed(1) : 0;

//     return (
//       <>
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//           <div className="flex items-center justify-between mb-6">
//             <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//               <FileText size={20} className="text-blue-600" />
//               Orientation Policy Management
//             </h2>
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={refreshData}
//                 className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium text-gray-700"
//                 title="Refresh Data"
//               >
//                 <RefreshCw size={16} />
//                 Refresh
//               </button>
//               <button
//                 onClick={() => {
//                   setShowAcceptanceList(!showAcceptanceList);
//                   if (!showAcceptanceList) fetchAcceptanceStatus();
//                 }}
//                 className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium text-gray-700"
//               >
//                 <Users size={16} />
//                 {showAcceptanceList ? 'Hide Acceptance' : 'View Acceptance Status'}
//               </button>
//             </div>
//           </div>

//           {/* Upload Section */}
//           <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
//             <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
//               <div className="flex-1">
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Upload New Policy (PDF only)
//                 </label>
//                 <input
//                   id="policy-file"
//                   type="file"
//                   accept=".pdf"
//                   onChange={(e) => setFile(e.target.files?.[0] || null)}
//                   className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
//                 />
//               </div>
//               <button
//                 onClick={uploadPolicy}
//                 disabled={uploading || !file}
//                 className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {uploading ? (
//                   <>
//                     <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
//                     Uploading...
//                   </>
//                 ) : (
//                   <>
//                     <Upload size={18} />
//                     Upload Policy
//                   </>
//                 )}
//               </button>
//             </div>
//             {uploadMessage && (
//               <div className={`mt-3 p-2 rounded text-sm ${uploadMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//                 {uploadMessage.text}
//               </div>
//             )}
//           </div>

//           {/* Current Policy Download */}
//           <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
//             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
//               <div>
//                 <h3 className="font-medium text-gray-800">Current Active Policy</h3>
//                 <p className="text-sm text-gray-600">Download the currently active orientation policy</p>
//               </div>
//               <button
//                 onClick={downloadPolicy}
//                 className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//               >
//                 <Eye size={18} />
//                 View Policy
//               </button>
//             </div>
//           </div>

//           {/* Acceptance Status List */}
//           {showAcceptanceList && (
//             <div className="mt-6">
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="font-medium text-gray-800 flex items-center gap-2">
//                   <CheckCircle size={18} className="text-green-600" />
//                   Employee Acceptance Status
//                 </h3>
//                 <div className="flex gap-3 text-sm">
//                   <span className="text-green-600">✓ Accepted: {acceptedCount}</span>
//                   <span className="text-yellow-600">⏳ Pending: {pendingCount}</span>
//                   <span className="text-blue-600">📊 Rate: {acceptanceRate}%</span>
//                 </div>
//               </div>
              
//               {loading ? (
//                 <div className="text-center py-8">
//                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
//                 </div>
//               ) : acceptanceStatuses.length === 0 ? (
//                 <div className="text-center py-8 text-gray-500">
//                   No employees found.
//                 </div>
//               ) : (
//                 <div className="overflow-x-auto">
//                   <table className="min-w-full divide-y divide-gray-200">
//                     <thead className="bg-gray-50">
//                       <tr>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee Code</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee Name</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Accepted Date</th>
//                       </tr>
//                     </thead>
//                     <tbody className="bg-white divide-y divide-gray-200">
//                       {acceptanceStatuses.map((status) => (
//                         <tr key={status.employeeId} className="hover:bg-gray-50">
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{status.employeeCode}</td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{status.fullName}</td>
//                           <td className="px-6 py-4 whitespace-nowrap">
//                             {status.hasAccepted ? (
//                               <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
//                                 <CheckCircle size={12} />
//                                 Accepted
//                               </span>
//                             ) : (
//                               <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
//                                 <XCircle size={12} />
//                                 Pending
//                               </span>
//                             )}
//                           </td>
//                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                             {status.acceptedAt ? new Date(status.acceptedAt).toLocaleDateString() : '-'}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       </>
//     );
//   }

//   // Employee View with Modal Popup
//   return (
//     <>
//       <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//         <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-6">
//           <FileText size={20} className="text-blue-600" />
//           Orientation Policy
//         </h2>

//         {/* Policy Status Card */}
//         <div className="mb-6 p-4 bg-gray-50 rounded-lg">
//           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//             <div>
//               <h3 className="font-medium text-gray-800">Current Policy Status</h3>
//               {myPolicyStatus ? (
//                 myPolicyStatus.accepted ? (
//                   <div className="mt-2">
//                     <span className="inline-flex items-center gap-2 px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
//                       <CheckCircle size={16} />
//                       Policy Accepted
//                     </span>
//                     <p className="text-xs text-gray-500 mt-1">
//                       Accepted on: {myPolicyStatus.acceptedDate ? new Date(myPolicyStatus.acceptedDate).toLocaleDateString() : 'N/A'}
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="mt-2">
//                     <span className="inline-flex items-center gap-2 px-3 py-1 text-sm font-semibold rounded-full bg-yellow-100 text-yellow-800">
//                       <XCircle size={16} />
//                       Pending Acceptance
//                     </span>
//                     <p className="text-xs text-gray-500 mt-1">Please review and accept the orientation policy</p>
//                   </div>
//                 )
//               ) : (
//                 <div className="mt-2 text-gray-500">Loading policy status...</div>
//               )}
//             </div>
//             <button
//               onClick={openPolicyModal}
//               className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//             >
//               <Eye size={18} />
//               View Policy
//             </button>
//           </div>
//         </div>

//         {/* Success/Error Messages */}
//         {uploadMessage && (
//           <div className={`mt-4 p-3 rounded-lg text-sm ${uploadMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//             {uploadMessage.text}
//           </div>
//         )}
//       </div>

//       {/* Policy Modal Popup */}
//       {showPolicyModal && (
//         <div className="fixed inset-0 z-50 overflow-y-auto">
//           {/* Backdrop */}
//           <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={closePolicyModal}></div>
          
//           {/* Modal */}
//           <div className="relative min-h-screen flex items-center justify-center p-4">
//             <div className="relative bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
              
//               {/* Modal Header */}
//               <div className="flex items-center justify-between p-4 border-b border-gray-200">
//                 <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//                   <FileText size={20} className="text-blue-600" />
//                   Orientation Policy
//                 </h3>
//                 <button
//                   onClick={closePolicyModal}
//                   className="text-gray-400 hover:text-gray-600 transition-colors"
//                 >
//                   <X size={24} />
//                 </button>
//               </div>
              
//               {/* Modal Body - PDF Viewer */}
//               <div className="flex-1 overflow-auto p-4 min-h-[400px]">
//                 {pdfLoading ? (
//                   <div className="flex items-center justify-center h-[500px]">
//                     <div className="text-center">
//                       <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//                       <p className="mt-4 text-gray-500">Loading policy document...</p>
//                     </div>
//                   </div>
//                 ) : policyPdfUrl ? (
//                   <iframe
//                     src={policyPdfUrl}
//                     title="Policy Document"
//                     className="w-full h-[500px] border-0 rounded-lg"
//                   />
//                 ) : (
//                   <div className="flex items-center justify-center h-[500px]">
//                     <div className="text-center text-gray-500">
//                       <FileText size={48} className="mx-auto mb-2 text-gray-400" />
//                       <p>Unable to load policy document.</p>
//                       <p className="text-sm">Please try again later.</p>
//                     </div>
//                   </div>
//                 )}
//               </div>
              
//               {/* Modal Footer - Accept Button */}
//               <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
//                 {!modalAcceptedStatus && myPolicyStatus?.policyExists && !myPolicyStatus.accepted ? (
//                   <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
//                     <div className="text-sm text-gray-600">
//                       <p className="font-medium">Please read the policy carefully before accepting.</p>
//                       <p className="text-xs text-gray-500 mt-1">By accepting, you confirm that you have read and understood the orientation policy.</p>
//                     </div>
//                     <button
//                       onClick={acceptPolicyFromModal}
//                       disabled={isAccepting}
//                       className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {isAccepting ? (
//                         <>
//                           <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
//                           Processing...
//                         </>
//                       ) : (
//                         <>
//                           <CheckCircle size={18} />
//                           I Accept the Policy
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 ) : (modalAcceptedStatus || myPolicyStatus?.accepted) ? (
//                   <div className="flex justify-center items-center gap-2 text-green-700 py-2">
//                     <CheckCircle size={20} />
//                     <span className="font-medium">✓ You have already accepted this policy. Thank you!</span>
//                   </div>
//                 ) : (
//                   <div className="flex justify-center items-center gap-2 text-yellow-700 py-2">
//                     <XCircle size={20} />
//                     <span className="font-medium">No active policy available to accept.</span>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

import React, { useState, useEffect, useCallback } from 'react';
import { FileText, Upload, Eye, CheckCircle, XCircle, Users, X, RefreshCw } from 'lucide-react';
import apiClient from '../../API/apiClient'; // Assuming you have this
import { API_ENDPOINTS } from '../../API/apiConfig'; // Assuming you have this

// Interface for the logged-in employee's policy status
interface PolicyStatus {
  policyExists: boolean;
  accepted: boolean;
  acceptedDate?: string;
}

// Interface for the admin's view of all employees' status
interface AcceptanceStatus {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  hasAccepted: boolean;
  acceptedAt: string | null;
}

export const PolicyManagement: React.FC<{ userRole: string }> = ({ userRole }) => {
  // State for file handling (Admin/HR)
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // State for data
  const [myPolicyStatus, setMyPolicyStatus] = useState<PolicyStatus | null>(null);
  const [acceptanceStatuses, setAcceptanceStatuses] = useState<AcceptanceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  
  // UI State
  const [showAcceptanceList, setShowAcceptanceList] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [policyPdfUrl, setPolicyPdfUrl] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);

  // Determine roles
  const normalizedRole = userRole?.toLowerCase() || 'employee';
  const isAdminOrHR = normalizedRole === 'admin' || normalizedRole === 'hr';

  // --- DATA FETCHING ---
  const fetchMyPolicyStatus = useCallback(async () => {
    try {
      setLoading(true);
     const token =
  sessionStorage.getItem("token") || localStorage.getItem("token");

const response = await apiClient.get<PolicyStatus>(
  API_ENDPOINTS.MyPolicyStatus,
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
      setMyPolicyStatus(response.data);
    } catch (error) {
      console.error('Error fetching policy status:', error);
      setMyPolicyStatus({ policyExists: false, accepted: false });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAcceptanceStatus = useCallback(async () => {
    try {
      setLoading(true);
      const token =
  sessionStorage.getItem("token") || localStorage.getItem("token");

const response = await apiClient.get<AcceptanceStatus[]>(
  API_ENDPOINTS.GetAcceptanceStatus,
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
      setAcceptanceStatuses(response.data);
    } catch (error) {
      console.error('Error fetching acceptance status:', error);
      setAcceptanceStatuses([]);
    } finally {
      setLoading(false);
    }
  }, []);
  
  const refreshData = useCallback(() => {
    if (isAdminOrHR) {
      fetchAcceptanceStatus();
    } else {
      fetchMyPolicyStatus();
    }
  }, [isAdminOrHR, fetchAcceptanceStatus, fetchMyPolicyStatus]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);
  
  // --- ACTIONS ---

  // For Employee: View Policy in a Modal
  const openPolicyModal = async () => {
    setShowPolicyModal(true);
    setPolicyPdfUrl(null); // Clear previous PDF
    try {
      const response = await apiClient.get(API_ENDPOINTS.GetCurrentOrientationPolicy, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPolicyPdfUrl(url);
    } catch (error) {
      console.error('Error fetching policy:', error);
    }
  };
  
  const closePolicyModal = () => {
    setShowPolicyModal(false);
    if (policyPdfUrl) {
      URL.revokeObjectURL(policyPdfUrl);
      setPolicyPdfUrl(null);
    }
  };

  // For Employee: Accept Policy from the Modal
  const handleAcceptPolicy = async () => {
    setIsAccepting(true);
    try {
      const token =
  sessionStorage.getItem("token") || localStorage.getItem("token");

const response = await apiClient.post(
  API_ENDPOINTS.AcceptOrientationPolicy,
  {},
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
      setMessage({ type: 'success', text: response.data.message || 'Policy accepted successfully!' });
      await fetchMyPolicyStatus(); // Refresh status
      closePolicyModal();
    } catch (error: any) {
      // ** FIX APPLIED HERE **
      let errorMessage = 'Failed to accept policy.';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.title) {
          errorMessage = error.response.data.title;
        }
      }
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsAccepting(false);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  // For Admin/HR: Upload a New Policy
  const handleUploadPolicy = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a PDF file.' });
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
    const response = await apiClient.post(
  API_ENDPOINTS.UploadOrientationPolicy,
  formData,
  {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  }
);

setMessage({
  type: 'success',
  text: response.data.message || 'Policy uploaded successfully!'
});
      setMessage({ type: 'success', text: response.data.message || 'Policy uploaded successfully!' });
      setFile(null);
      (document.getElementById('policy-file') as HTMLInputElement).value = ''; // Reset file input
      await fetchAcceptanceStatus(); // Refresh the list of employees
    } catch (error: any) {
      // ** FIX APPLIED HERE **
      // This logic safely extracts a string from the server's error response.
      let errorMessage = 'Upload failed.';
      if (error.response?.data) {
          if (typeof error.response.data === 'string') {
              // For simple BadRequest("message") responses
              errorMessage = error.response.data;
          } else if (error.response.data.title) {
              // For ProblemDetails objects from .NET
              errorMessage = error.response.data.title;
          } else if (error.response.data.message) {
              // For custom { message: "..." } error objects
              errorMessage = error.response.data.message;
          }
      }
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setUploading(false);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  // --- RENDER LOGIC (No changes below this line) ---

  // Loading State
  if (loading && !myPolicyStatus && !isAdminOrHR) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border"><p>Loading Policy Information...</p></div>
    );
  }

  // Admin and HR View
  if (isAdminOrHR) {
    const total = acceptanceStatuses.length;
    const accepted = acceptanceStatuses.filter(s => s.hasAccepted).length;

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <FileText size={20} className="text-blue-600" />
            Orientation Policy Management
          </h2>
          <button onClick={refreshData} className="p-2 hover:bg-gray-100 rounded-full"><RefreshCw size={16} /></button>
        </div>
        
        {message && <div className={`p-3 rounded text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message.text}</div>}
        
        {/* Upload Section */}
        <div className="p-4 border-2 border-dashed rounded-lg bg-gray-50 flex items-center gap-4">
          <input
            id="policy-file" type="file" accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="flex-grow w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <button onClick={handleUploadPolicy} disabled={uploading || !file} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {uploading ? 'Uploading...' : <><Upload size={16} /> Upload</>}
          </button>
        </div>

        {/* Status & Actions Section */}
        <div className="p-4 bg-blue-50 rounded-lg flex justify-between items-center">
          <div>
            <h3 className="font-medium">Acceptance Status</h3>
            {total > 0 ? (
                <p className="text-sm text-gray-600">{accepted} of {total} employees have accepted.</p>
            ) : (
                <p className="text-sm text-gray-600">No active policy or employees found.</p>
            )}
          </div>
          <button onClick={() => setShowAcceptanceList(!showAcceptanceList)} className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg hover:bg-gray-50 text-sm">
            <Users size={16} /> {showAcceptanceList ? 'Hide List' : 'View List'}
          </button>
        </div>

        {/* Acceptance List Table */}
        {showAcceptanceList && (
            <div className="overflow-x-auto max-h-96">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Employee</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {acceptanceStatuses.map(s => (
                            <tr key={s.employeeId}>
                                <td className="px-4 py-2 text-sm">{s.fullName} ({s.employeeCode})</td>
                                <td className="px-4 py-2 text-sm">
                                    {s.hasAccepted ? <span className="text-green-600 font-semibold">Accepted</span> : <span className="text-yellow-600">Pending</span>}
                                </td>
                                <td className="px-4 py-2 text-sm">{s.acceptedAt ? new Date(s.acceptedAt).toLocaleDateString() : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>
    );
  }

  // Employee View
  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
          <FileText size={20} className="text-blue-600" />
          Orientation Policy
        </h2>

        {message && <div className={`mb-4 p-3 rounded text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message.text}</div>}
        
        <div className="p-4 bg-gray-50 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="font-medium text-gray-800">Current Policy Status</h3>
            {myPolicyStatus?.policyExists ? (
              myPolicyStatus.accepted ? (
                <div className="flex items-center gap-2 mt-1 text-green-700">
                  <CheckCircle size={16} />
                  <p className="text-sm">Accepted on {new Date(myPolicyStatus.acceptedDate!).toLocaleDateString()}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-1 text-yellow-700">
                  <XCircle size={16} />
                  <p className="text-sm font-semibold">Pending Acceptance</p>
                </div>
              )
            ) : (
              <p className="text-sm text-gray-500 mt-1">No active orientation policy is available at the moment.</p>
            )}
          </div>
          {myPolicyStatus?.policyExists && (
            <button onClick={openPolicyModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Eye size={18} />
              View Policy
            </button>
          )}
        </div>
      </div>
      
      {/* Policy Viewer Modal */}
      {showPolicyModal && (
            <div className="fixed inset-0 bg-transparent backdrop-brightness-70 flex justify-center items-center z-50">

          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
            <header className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Orientation Policy</h3>
              <button onClick={closePolicyModal} className="p-1 rounded-full hover:bg-gray-200"><X size={20} /></button>
            </header>
            <main className="flex-grow overflow-y-auto p-2">
              {policyPdfUrl ? (
                <iframe src={policyPdfUrl} title="Policy Document" className="w-full h-full border-0" />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">Loading document...</div>
              )}
            </main>
            <footer className="p-4 border-t bg-gray-50 text-center">
              {myPolicyStatus?.accepted ? (
                <div className="flex justify-center items-center gap-2 text-green-700 font-semibold">
                  <CheckCircle size={20} />
                  You have already accepted this policy.
                </div>
              ) : (
                <button 
                  onClick={handleAcceptPolicy} 
                  disabled={isAccepting}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {isAccepting ? 'Accepting...' : 'I Accept the Policy'}
                </button>
              )}
            </footer>
          </div>
        </div>
      )}
    </>
  );
};