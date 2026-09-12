type TextBlockViewProps = {
  content: string;
};

export default function TextBlockView({ content }: TextBlockViewProps) {
  return <div className="rounded-lg border border-sky-200 bg-sky-50 p-3"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-sky-700">Text</p><p className="whitespace-pre-wrap text-sm text-sky-950">{content}</p></div>;
}
