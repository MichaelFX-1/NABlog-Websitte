import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Paperclip, Upload, Trash2, FileText, ImageIcon, ExternalLink } from "lucide-react";
import {
  useCaseFiles,
  useUploadCaseFile,
  useDeleteCaseFile,
  getCaseFileUrl,
  type CaseFile,
} from "@/hooks/useCaseFiles";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { safeErrorMessage } from "@/lib/security";

interface Props {
  caseId: string;
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const CaseFileSection = ({ caseId }: Props) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const { data: files, isLoading } = useCaseFiles(caseId);
  const upload = useUploadCaseFile();
  const remove = useDeleteCaseFile();
  const [openingId, setOpeningId] = useState<string | null>(null);

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await upload.mutateAsync({ caseId, file });
      toast({ title: "File attached" });
    } catch (err) {
      toast({ title: "Upload failed", description: safeErrorMessage(err), variant: "destructive" });
    }
  };

  const open = async (f: CaseFile) => {
    setOpeningId(f.id);
    try {
      const url = await getCaseFileUrl(f.file_path);
      if (!url) throw new Error("Could not generate download link");
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast({ title: "Could not open", description: safeErrorMessage(err), variant: "destructive" });
    } finally {
      setOpeningId(null);
    }
  };

  const onDelete = async (f: CaseFile) => {
    if (!confirm(`Delete "${f.name}"?`)) return;
    try {
      await remove.mutateAsync(f);
      toast({ title: "File removed" });
    } catch (err) {
      toast({ title: "Delete failed", description: safeErrorMessage(err), variant: "destructive" });
    }
  };

  return (
    <div className="border-t border-border pt-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Paperclip className="h-4 w-4 text-primary" />
          <h2 className="font-heading font-semibold">Attachments</h2>
          <span className="text-xs text-muted-foreground">({files?.length ?? 0})</span>
        </div>
        <Button size="sm" onClick={() => fileInput.current?.click()} disabled={upload.isPending}>
          {upload.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Upload className="h-4 w-4" /> Upload file
            </>
          )}
        </Button>
        <input
          ref={fileInput}
          type="file"
          className="hidden"
          accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
          onChange={handleSelect}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (files?.length ?? 0) === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">
          No files yet. Attach images or documents (max 25MB).
        </p>
      ) : (
        <ul className="space-y-2">
          {files!.map((f) => {
            const isImage = f.mime_type.startsWith("image/");
            const canDelete = !!user && (f.uploaded_by === user.id || isAdmin);
            return (
              <li
                key={f.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-card/50 p-3"
              >
                <div className="w-9 h-9 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  {isImage ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{f.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatSize(f.file_size)} • {new Date(f.created_at).toLocaleString()}
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => open(f)} disabled={openingId === f.id}>
                  {openingId === f.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ExternalLink className="h-4 w-4" />
                  )}
                </Button>
                {canDelete && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDelete(f)}
                    disabled={remove.isPending}
                    aria-label="Delete file"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default CaseFileSection;
