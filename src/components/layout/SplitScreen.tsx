import PreviewPane from "./PreviewPane";
import Sidebar from "./Sidebar";

export default function SplitScreen() {
  return (
    <main className="flex min-h-screen flex-col bg-background font-sans text-text-primary md:flex-row">
      <Sidebar />
      <PreviewPane />
    </main>
  );
}
