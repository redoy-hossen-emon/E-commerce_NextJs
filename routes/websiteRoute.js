export const web_home = "/";
export const web_login = "/auth/login";
export const web_signup = "/auth/signup";
export const web_forgot_password = "/auth/forgot-password";
export const web_resend_email = "/auth/resend-email";
export const user_dashboard = "/";
export const web_otp = "/auth/verify-otp";

// admin routes -------------

export const admin_dashboard = "/admin/dashboard";
export const admin_media = "/admin/media";
export const admin_cetagory_show = "/admin/cetagory";
export const admin_cetagory_add = "/admin/cetagory/add";
export const admin_cetagory_edit = (editId) => `/admin/cetagory/edit/${editId}`;

export const admin_trash = "/admin/trash";

export const admin_product_show = "/admin/products";
export const admin_product_add = "/admin/products/add";
export const admin_product_edit = (editId) => `/admin/products/edit/${editId}`;
