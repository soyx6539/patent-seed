import { useRef, useState } from 'react';
import { ImagePlus, Trash2, FileText } from 'lucide-react';
import type { Project, Sketch } from '@/types';

interface Props {
  project: Project;
  onChange: (patch: Partial<Project>) => void;
}

const MAX_SKETCHES = 10;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_DATA_URL_CHARS = 3_500_000;
const MAX_IMAGE_DIMENSION = 1600;

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('이미지를 읽지 못했습니다.'));
    reader.onerror = () => reject(reader.error ?? new Error('이미지를 읽지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

async function compressImage(file: File): Promise<string> {
  // Small vector sketches stay crisp; large raster photos are resized so a
  // few phone photos cannot silently exhaust localStorage.
  if (file.type === 'image/svg+xml') {
    if (file.size > 500 * 1024) throw new Error('SVG 파일이 너무 큽니다(최대 500KB).');
    return fileToDataUrl(file);
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('이미지를 열지 못했습니다.'));
      img.src = objectUrl;
    });
    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('이미지를 변환하지 못했습니다.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function MemoSketchStep({ project, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [warning, setWarning] = useState('');

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const next: Sketch[] = [...project.sketches];
    const warnings: string[] = [];
    let totalChars = next.reduce((sum, sketch) => sum + sketch.dataUrl.length, 0);
    const usedNumbers = next
      .map((sketch) => Number(sketch.label.replace(/[^0-9]/g, '')))
      .filter((number) => Number.isFinite(number));
    let nextNumber = (usedNumbers.length ? Math.max(...usedNumbers) : 0) + 1;

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        warnings.push(`${file.name}: 이미지 파일만 첨부할 수 있습니다.`);
        continue;
      }
      if (next.length >= MAX_SKETCHES) {
        warnings.push(`스케치는 최대 ${MAX_SKETCHES}장까지 첨부할 수 있습니다.`);
        break;
      }
      if (file.size > MAX_FILE_BYTES) {
        warnings.push(`${file.name}: 파일이 너무 큽니다(최대 10MB).`);
        continue;
      }
      try {
        const dataUrl = await compressImage(file);
        if (totalChars + dataUrl.length > MAX_TOTAL_DATA_URL_CHARS) {
          warnings.push(
            `${file.name}: 브라우저 저장 공간을 넘을 수 있어 추가하지 않았습니다. 기존 스케치를 줄여 주세요.`,
          );
          continue;
        }
        next.push({
          id: crypto.randomUUID(),
          label: `도 ${nextNumber}`,
          name: file.name,
          dataUrl,
        });
        totalChars += dataUrl.length;
        nextNumber += 1;
      } catch (error) {
        warnings.push(
          `${file.name}: ${error instanceof Error ? error.message : '이미지를 추가하지 못했습니다.'}`,
        );
      }
    }
    setWarning(warnings.join(' '));
    if (next.length !== project.sketches.length) onChange({ sketches: next });
  };

  const removeSketch = (id: string) => {
    onChange({
      // Keep labels stable so references such as "도 2" in the draft do not move.
      sketches: project.sketches.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <FileText className="h-5 w-5 text-emerald-600" />
          어떤 걸 만들고 싶나요?
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          1~2 문장으로 자유롭게 적어주세요. 나중에 언제든 고칠 수 있어요.
        </p>
        <textarea
          value={project.memo}
          onChange={(e) => onChange({ memo: e.target.value })}
          placeholder="예: 한 손으로 뚜껑을 여는 순간 반찬 칸이 자동으로 벌어지는 도시락통을 만들고 싶어요."
          rows={4}
          className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <ImagePlus className="h-5 w-5 text-emerald-600" />
            스케치 첨부
          </h2>
          <span className="text-xs text-slate-400">최대 {MAX_SKETCHES}장 · 자동 축소 · 이 브라우저에만 저장</span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            void addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-6 text-sm font-medium text-slate-500 hover:border-emerald-400 hover:text-emerald-600"
        >
          <ImagePlus className="h-4 w-4" />
          스케치 이미지 올리기
        </button>
        {warning && (
          <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            {warning}
          </p>
        )}

        {project.sketches.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.sketches.map((s) => (
              <li
                key={s.id}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                <img src={s.dataUrl} alt={s.label} className="h-28 w-full object-cover" />
                <span className="absolute left-2 top-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {s.label}
                </span>
                <span className="block truncate px-2 py-1 text-[11px] text-slate-500">{s.name}</span>
                <button
                  onClick={() => removeSketch(s.id)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-rose-500 shadow hover:bg-white"
                  aria-label={`${s.label} 삭제`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
