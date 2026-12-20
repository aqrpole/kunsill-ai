cat <<'EOF' > app/dashboard/page.js
import { redirect } from "next/navigation";

export default function DashboardIndexPage() {
  redirect("/dashboard/overview");
}
EOF
