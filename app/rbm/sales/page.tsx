import { redirect } from "next/navigation";

export default function RBMSalesPage() {
  redirect("/rbm/reports?tab=sales");
}
