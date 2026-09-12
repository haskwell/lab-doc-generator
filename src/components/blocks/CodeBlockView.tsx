type CodeBlockViewProps = {
  content: string;
};

export default function CodeBlockView({ content }: CodeBlockViewProps) {
  return <div className="rounded-lg border border-violet-200 bg-violet-50 p-3"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-violet-700">Code</p><pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-violet-950">{content}</pre></div>;
}
