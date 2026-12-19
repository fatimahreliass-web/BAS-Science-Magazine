async function isStaticPng(file) {
    const bytes = new DataView(await file.arrayBuffer());
    for (let offset = 8; offset + 12 <= bytes.byteLength;) {
        const length = bytes.getUint32(offset);
        if (length > bytes.byteLength - offset - 12) return false;
        const type = bytes.getUint32(offset + 4);
        if (type === 0x6163544c) return false; // acTL marks animated PNG.
        if (type === 0x49444154) return true; // acTL must precede the first IDAT.
        offset += length + 12;
    }
    return false;
}

async function prepareMagazineImage(file) {
    if (!["image/jpeg", "image/png"].includes(file.type) ||
        file.size <= 300 * 1024 || typeof createImageBitmap !== "function") {
        return file;
    }

    let image;
    try {
        if (file.type === "image/png" && !await isStaticPng(file)) return file;
        image = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        const compressed = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.84));
        if (!compressed || compressed.type !== "image/webp" || compressed.size >= file.size) return file;
        return new File([compressed], file.name.replace(/\.[^./]+$/, "") + ".webp", {
            type: compressed.type, lastModified: file.lastModified,
        });
    } catch {
        return file;
    } finally {
        image?.close();
    }
}
