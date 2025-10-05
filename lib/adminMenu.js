import {
  admin_cetagory_add,
  admin_cetagory_show,
  admin_media,
} from "@/routes/websiteRoute";
import {
  LayoutDashboard,
  Grid,
  ShoppingCart,
  Tag,
  Gift,
  ClipboardList,
  Users,
  Star,
  Image as ImageIcon,
} from "lucide-react";

export const MENU = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
    href: "/admin/dashboard",
  },
  {
    key: "category",
    label: "Category",
    icon: <Grid className="h-5 w-5" />,
    children: [
      { label: "Add Category", href: admin_cetagory_add },
      { label: "All Category", href: admin_cetagory_show },
    ],
  },
  {
    key: "products",
    label: "Products",
    icon: <ShoppingCart className="h-5 w-5" />,
    children: [
      { label: "Add Product", href: "/admin/products/add" },
      { label: "Add Variant", href: "/admin/products/add-variant" },
      { label: "All Products", href: "/admin/products" },
      { label: "Product Variants", href: "/admin/products/variants" },
    ],
  },
  {
    key: "coupons",
    label: "Coupons",
    icon: <Tag className="h-5 w-5" />,
    href: "/admin/coupons",
  },
  {
    key: "orders",
    label: "Orders",
    icon: <ClipboardList className="h-5 w-5" />,
    href: "/admin/orders",
  },
  {
    key: "customers",
    label: "Customers",
    icon: <Users className="h-5 w-5" />,
    href: "/admin/customers",
  },
  {
    key: "rating",
    label: "Rating & Review",
    icon: <Star className="h-5 w-5" />,
    href: "/admin/reviews",
  },
  {
    key: "media",
    label: "Media",
    icon: <ImageIcon className="h-5 w-5" />,
    href: admin_media,
  },
];
