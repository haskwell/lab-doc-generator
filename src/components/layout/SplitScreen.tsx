import PreviewPane from "./PreviewPane";
import Sidebar from "./Sidebar";

export default function SplitScreen() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background font-sans text-text-primary md:h-screen md:flex-row md:overflow-hidden">
      <Sidebar />
      <PreviewPane />
    </main>
  );
}