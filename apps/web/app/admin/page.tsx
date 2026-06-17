import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const rows = [
  ["工具审核", "预留", "第 2 阶段"],
  ["分类管理", "预留", "第 2 阶段"],
  ["标签管理", "预留", "第 2 阶段"],
];

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Admin</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          后台首页占位
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          后台完整工作台将在后续阶段建设。本阶段只验证路由、布局和基础表格风格。
        </p>
      </div>
      <section className="rounded-[1.75rem] border border-border bg-card p-4 shadow-[0_24px_70px_-56px_rgba(17,17,17,0.45)]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>模块</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>计划</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([module, status, plan]) => (
              <TableRow key={module}>
                <TableCell className="font-medium">{module}</TableCell>
                <TableCell>{status}</TableCell>
                <TableCell className="text-muted-foreground">{plan}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </main>
  );
}
