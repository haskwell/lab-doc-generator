import PreviewPane from "./PreviewPane";
import Sidebar from "./Sidebar";

export default function SplitScreen() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-100 text-slate-900 md:flex-row">
      <Sidebar />
      <PreviewPane />
    </main>
  )
}
