import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8001/api/',
});

export const login = (data) => API.post('login/', data);
export const logout = (token, refreshToken) => API.post('logout/', { refresh_token: refreshToken }, { headers: { Authorization: `Bearer ${token}` } });
export const signup = (data) => API.post('signup/', data);
export const passwordReset = (data) => API.post('password-reset/', data);
export const getProfile = (token) => API.get('profile/', { headers: { Authorization: `Bearer ${token}` } });
export const getResults = (token) => API.get('results/', { headers: { Authorization: `Bearer ${token}` } });
export const getPayments = (token) => API.get('payments/', { headers: { Authorization: `Bearer ${token}` } });
export const getCourses = (token) => API.get('courses/', { headers: { Authorization: `Bearer ${token}` } });
export const getHostel = (token) => API.get('hostels/', { headers: { Authorization: `Bearer ${token}` } });

// Biodata management
export const getBiodata = (token) => API.get('biodata/', { headers: { Authorization: `Bearer ${token}` } });
export const createBiodata = (token, data) => API.post('biodata/', data, { headers: { Authorization: `Bearer ${token}` } });
export const updateBiodata = (token, id, data) => API.patch(`biodata/${id}/`, data, { headers: { Authorization: `Bearer ${token}` } });

// Lecturer actions
export const uploadCourse = (token, data) => API.post('lecturer/course/upload/', data, { headers: { Authorization: `Bearer ${token}` } });
export const uploadResult = (token, data) => API.post('lecturer/result/upload/', data, { headers: { Authorization: `Bearer ${token}` } });
export const uploadResultBulk = (token, results) => API.post('lecturer/result/upload-bulk/', { results }, { headers: { Authorization: `Bearer ${token}` } });

// HOD approvals
export const getPendingApprovals = (token) => API.get('hod/pending-approvals/', { headers: { Authorization: `Bearer ${token}` } });
export const approveCourse = (token, id) => API.post(`hod/course/${id}/approve/`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const declineCourse = (token, id, reason) => API.post(`hod/course/${id}/decline/`, { reason }, { headers: { Authorization: `Bearer ${token}` } });
export const approveResult = (token, id) => API.post(`hod/result/${id}/approve/`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const declineResult = (token, id, reason) => API.post(`hod/result/${id}/decline/`, { reason }, { headers: { Authorization: `Bearer ${token}` } });

// Notifications
export const getNotifications = (token) => API.get('notifications/', { headers: { Authorization: `Bearer ${token}` } });
export const getUnreadNotificationCount = (token) => API.get('notifications/', { headers: { Authorization: `Bearer ${token}` } }).then(r => (r.data || []).filter(n => !n.is_read).length);
export const markAllNotificationsRead = (token) => API.post('notifications/mark_all_read/', {}, { headers: { Authorization: `Bearer ${token}` } });

export async function staffRegister({ email, username, password, department, role, reg_id }) {
  return API.post('staff-register/', {
    email,
    username,
    password,
    department,
    role,
    reg_id,
  });
}

export default API;


