import { useRef } from 'react';
import { ImagePlus, Trash2, FileText } from 'lucide-react';
import type { Project, Sketch } from '@/types';

interface Props {
  project: Project;
  onChange: (patch: Partial<Project>) => void;
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function MemoSketchStep({ project, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const next: Sketch[] = [...project.sketches];
    let idx = next.length + 1;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const dataUrl = await fileToDataUrl(file);
        next.push({
          id: crypto.randomUUID(),
          label: `도 ${idx}`,
          name: file.name,
          dataUrl,
        });
        idx++;
      } catch {
        // skip unreadable file
      }
    }
    onChange({ sketches: next });
  };

  const removeSketch = (id: string) => {
    onChange({
      sketches: project.sketches
        .filter((s) => s.id !== id)
        .map((s, i) => ({ ...s, label: `도 ${i + 1}` })),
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
          <span className="text-xs text-slate-400">이미지는 이 브라우저에만 저장됩니다</span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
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
