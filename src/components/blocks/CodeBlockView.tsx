type CodeBlockViewProps = {
  content: string;
};

export default function CodeBlockView({ content }: CodeBlockViewProps) {
  return <div className="rounded-lg border border-accent-code/30 bg-accent-code/10 p-3"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-code">Code</p><pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-text-primary">{content}</pre></div>;
}
