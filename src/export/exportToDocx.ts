import {
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  convertInchesToTwip,
} from "docx";
import { saveAs } from "file-saver";
import type {
  ContentBlock,
  DocumentData,
  ScreenshotBlock,
  StudentInfo,
  Task,
} from "../types";

/** Content width available on a Letter page with 1" margins, at 96dpi, minus a small safety buffer. */
const MAX_IMAGE_WIDTH_PX = 600;

const HEADING_LEVELS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
] as const;

function headingLevelForDepth(depth: number) {
  return HEADING_LEVELS[Math.min(depth, HEADING_LEVELS.length - 1)];
}

function sanitizeFileName(name: string): string {
  const trimmed = name.trim() || "Untitled Document";
  return trimmed.replace(/[\\/:*?"<>|]+/g, "-");
}

function scaleToFit(
  width: number,
  height: number,
  maxWidth: number,
): { width: number; height: number } {
  if (width <= maxWidth) return { width, height };
  const ratio = maxWidth / width;
  return { width: maxWidth, height: Math.round(height * ratio) };
}

/** Draws a Blob of any browser-supported image type onto a canvas and re-encodes it as PNG, so ImageRun always gets a type it accepts. */
async function rasterizeImage(
  source: Blob,
): Promise<{ data: Uint8Array; width: number; height: number }> {
  const bitmap = await createImageBitmap(source);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context is not available");
  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) =>
        result
          ? resolve(result)
          : reject(new Error("Could not encode screenshot as PNG")),
      "image/png",
    );
  });

  const buffer = await pngBlob.arrayBuffer();
  return {
    data: new Uint8Array(buffer),
    width: canvas.width,
    height: canvas.height,
  };
}

function textLinesToParagraphs(content: string): Paragraph[] {
  return content
    .split("\n")
    .map(
      (line) =>
        new Paragraph({
          children: [new TextRun(line)],
          spacing: { after: 120 },
        }),
    );
}

function codeBlockToTable(content: string): Table {
  const lines = content.split("\n").map(
    (line) =>
      new Paragraph({
        children: [new TextRun({ text: line, font: "Courier New", size: 20 })],
      }),
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: "F1F1F1" },
            margins: { top: 100, bottom: 100, left: 150, right: 150 },
            children: lines,
          }),
        ],
      }),
    ],
  });
}

async function screenshotBlockToParagraphs(
  block: ScreenshotBlock,
): Promise<Paragraph[]> {
  const { data, width, height } = await rasterizeImage(block.image);
  const { width: displayWidth, height: displayHeight } = scaleToFit(
    width,
    height,
    MAX_IMAGE_WIDTH_PX,
  );

  const image = new Paragraph({
    children: [
      new ImageRun({
        type: "png",
        data,
        transformation: { width: displayWidth, height: displayHeight },
      }),
    ],
    spacing: { after: 80 },
  });
  const caption = new Paragraph({
    children: [
      new TextRun({
        text: block.fileName,
        italics: true,
        size: 18,
        color: "666666",
      }),
    ],
    spacing: { after: 200 },
  });

  return [image, caption];
}

async function blockToElements(
  block: ContentBlock,
): Promise<(Paragraph | Table)[]> {
  if (block.type === "text") return textLinesToParagraphs(block.content);
  if (block.type === "code") return [codeBlockToTable(block.content)];
  return screenshotBlockToParagraphs(block);
}

async function renderTask(
  taskId: string,
  tasks: Record<string, Task>,
  blocks: Record<string, ContentBlock>,
  depth: number,
): Promise<(Paragraph | Table)[]> {
  const task = tasks[taskId];
  if (!task) return [];

  const heading = new Paragraph({
    heading: headingLevelForDepth(depth),
    text: task.title,
    spacing: { before: 240, after: 120 },
  });

  const blockElements = (
    await Promise.all(
      task.blockIds.map((blockId) =>
        blocks[blockId]
          ? blockToElements(blocks[blockId])
          : Promise.resolve([]),
      ),
    )
  ).flat();

  const childElements = (
    await Promise.all(
      task.childTaskIds.map((childId) =>
        renderTask(childId, tasks, blocks, depth + 1),
      ),
    )
  ).flat();

  return [heading, ...blockElements, ...childElements];
}

const STUDENT_FIELDS: { key: keyof StudentInfo; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "batch", label: "Batch" },
  { key: "roll", label: "Roll" },
  { key: "course", label: "Course" },
];

function buildStudentInfoTable(student: StudentInfo): Table | null {
  const rows = STUDENT_FIELDS.filter(
    (field) => student[field.key].trim().length > 0,
  ).map(
    (field) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: field.label, bold: true })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            children: [new Paragraph(student[field.key])],
          }),
        ],
      }),
  );

  if (!rows.length) return null;
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
}

/**
 * Builds the .docx document from the current document data and packs it into a Blob.
 * This is the single source of truth for turning a DocumentData tree into an actual
 * Word document — both the "Export" button and the live preview call this same
 * function, so what you see in the preview is always exactly what gets downloaded.
 */
export async function buildDocxBlob(documentData: DocumentData): Promise<Blob> {
  const titleParagraph = new Paragraph({
    heading: HeadingLevel.TITLE,
    text: documentData.documentName || "Untitled Document",
    spacing: { after: 200 },
  });

  const studentTable = buildStudentInfoTable(documentData.student);

  const taskElements = (
    await Promise.all(
      documentData.taskIds.map((taskId) =>
        renderTask(taskId, documentData.tasks, documentData.blocks, 0),
      ),
    )
  ).flat();

  const children: (Paragraph | Table)[] = [titleParagraph];
  if (studentTable)
    children.push(
      studentTable,
      new Paragraph({ text: "", spacing: { after: 200 } }),
    );
  children.push(...taskElements);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

/** Builds the .docx (via buildDocxBlob) and triggers a browser download of it. */
export async function exportToDocx(documentData: DocumentData): Promise<void> {
  const blob = await buildDocxBlob(documentData);
  saveAs(blob, `${sanitizeFileName(documentData.documentName)}.docx`);
}
