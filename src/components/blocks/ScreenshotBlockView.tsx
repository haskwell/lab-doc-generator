import { useEffect, useState } from "react";

type ScreenshotBlockViewProps = {
  image: Blob;
  fileName: string;
};

export default function ScreenshotBlockView({ image, fileName }: ScreenshotBlockViewProps) {
  const [source, setSource] = useState("");

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => setSource(String(reader.result ?? ""));
    reader.readAsDataURL(image);
    return () => reader.abort();
  }, [image]);

  return <img src={source} alt={fileName} className="size-14 rounded object-cover ring-1 ring-accent-screenshot/30" />;
}
