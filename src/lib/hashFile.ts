import SparkMD5 from 'spark-md5';

export async function hashFileMd5AndSha256(
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<{ md5: string; sha256: string }> {
  const chunkSize = 2 * 1024 * 1024;
  const spark = new SparkMD5.ArrayBuffer();
  const total = file.size || 1;
  let offset = 0;

  while (offset < file.size) {
    const slice = file.slice(offset, offset + chunkSize);
    const buf = await slice.arrayBuffer();
    spark.append(buf);
    offset += buf.byteLength;
    onProgress?.(Math.min(1, offset / total));
  }

  const md5 = spark.end();

  // Compute SHA-256 for files up to 250 MB in browser memory safely
  let sha256 = 'Skipped for file > 250 MB (use desktop sha256sum)';
  if (file.size <= 250 * 1024 * 1024) {
    const full = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', full);
    sha256 = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  return { md5, sha256 };
}

export async function quickMd5(file: File): Promise<string> {
  const spark = new SparkMD5.ArrayBuffer();
  const limit = Math.min(file.size, 64 * 1024 * 1024);
  const buf = await file.slice(0, limit).arrayBuffer();
  spark.append(buf);
  return spark.end();
}
