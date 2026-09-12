export function findImageFile(files: FileList | File[]): File | undefined {
	return Array.from(files).find((file) => file.type.startsWith("image/"));
}
