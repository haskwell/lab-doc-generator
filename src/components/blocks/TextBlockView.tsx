type TextBlockViewProps = {
  content: string;
};

export default function TextBlockView({ content }: TextBlockViewProps) {
  return <div className="rounded-lg border border-accent-text/30 bg-accent-text/10 p-3"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-text">Text</p><p className="whitespace-pre-wrap text-sm text-text-primary">{content}</p></div>;
}
